'use client';

import { type ReactNode, useState } from 'react';
import { putSeller, refreshSeller, seller, type SellerOrder, useNow, useSeller } from '@/lib/admin';
import { errorText } from '@/lib/api';
import { DAY, formatDay, formatMoment, formatPhone, formatPrice, keepUnits } from '@/lib/format';
import { accessChanged, askPayment, endingSoon, fullAccess, passReady, paymentMissing } from '@/lib/messages';
import { PAYMENTS, TICKETS } from '@/lib/types';
import { useForm } from '@/lib/use-form';
import { CopyButton } from '../copy-button';
import { FormNote } from '../form-note';
import { PassStrip } from '../pass-strip';
import { Printer } from '../printer';
import { ago, Message, stateOf } from './bits';
import { Deliver } from './deliver';

const Line = ({ label, copy, children }: { label: string; copy?: string; children: ReactNode }) => (
  <div className={`entry ${copy ? 'items-center py-0.5' : ''}`}>
    <dt>{label}</dt>
    <dd className={copy ? 'flex items-center gap-1' : undefined}>
      {children}
      {copy && <CopyButton value={copy} label={label.toLowerCase()} />}
    </dd>
  </div>
);

/** Une commande vue par le vendeur : ce qu'il a à faire d'abord, le reste ensuite. */
export function OrderSheet({ id }: { id: string }) {
  const path = `/orders/${id}`;
  const { data: order, error, reload } = useSeller<SellerOrder>(path);
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);
  const [replacing, setReplacing] = useState(false);
  const now = useNow();

  if (!order) {
    return error ? (
      <>
        <p className="text-lg font-bold">{error}</p>
        <button type="button" className="btn mt-5" onClick={() => void reload()}>
          Réessayer
        </button>
      </>
    ) : (
      <Printer title="On sort la commande" />
    );
  }

  async function change(data: object) {
    setBusy(true);
    setProblem('');
    try {
      putSeller(path, await seller<SellerOrder>(path, 'PATCH', data));
      refreshSeller();
    } catch (reason) {
      setProblem(errorText(reason));
    }
    setBusy(false);
  }

  const { payment, credentials: access, ticket } = order;
  const phone = order.customerPhone;
  const delivered = order.status === 'DELIVERED';

  return (
    <article className="pad-host">
      <PassStrip name={order.serviceName} look={order.service} aside={stateOf(order).text} />
      <div className="-mt-4 grid gap-4">
        {order.status === 'PENDING' && (
          <section className="paper pad pad-yellow">
            <h2 className="pad-title">{payment ? 'Paiement à vérifier' : 'Pas encore payé'}</h2>
            {payment ? (
              <dl className="mt-3">
                <Line label="Montant">{formatPrice(order.priceCents)}</Line>
                <Line label="Par">{PAYMENTS[payment.method]}</Line>
                <Line label="Transaction" copy={payment.reference}>
                  <span className="code">{payment.reference}</span>
                </Line>
                <Line label="Déclaré">{ago(payment.claimedAt, now)}</Line>
              </dl>
            ) : (
              <p className="mt-3">
                {formatPrice(order.priceCents)} à recevoir. Commandé {ago(order.createdAt, now)}.
              </p>
            )}
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                className="btn"
                disabled={busy}
                onClick={() => void change({ status: 'PAID' })}
              >
                Paiement reçu
              </button>
              <Message phone={phone} text={payment ? paymentMissing(order) : askPayment(order)}>
                {payment ? 'Je ne le trouve pas' : 'Relancer'}
              </Message>
            </div>
          </section>
        )}

        {(order.status === 'PAID' || (delivered && replacing)) && (
          <section className="paper pad pad-pink">
            <h2 className="pad-title">{replacing ? 'Nouveaux accès' : 'Livrer'}</h2>
            {order.note && (
              <p className="mt-3">
                Demande du client{'\u00a0'}: <b>{order.note}</b>
              </p>
            )}
            <Deliver order={order} onDone={() => setReplacing(false)} />
          </section>
        )}

        {ticket && !ticket.closedAt && <Ticket order={order} path={path} />}

        {delivered && !replacing && access && (
          <section className="paper pad pad-pink">
            <h2 className="pad-title">{order.expired ? 'Anciens accès' : 'Accès livrés'}</h2>
            <dl className="mt-3">
              <Line label="E-mail" copy={access.email}>
                {access.email}
              </Line>
              <Line label="Mot de passe" copy={access.password}>
                <span className="code">{access.password}</span>
              </Line>
              {access.profile && <Line label="Profil">{access.profile}</Line>}
              {access.pin && (
                <Line label="Code PIN" copy={access.pin}>
                  <span className="code">{access.pin}</span>
                </Line>
              )}
              {order.expiresAt && (
                <Line label={order.expired ? 'Terminé le' : 'Jusqu’au'}>{formatDay(order.expiresAt)}</Line>
              )}
            </dl>
            {access.instructions && <p className="mt-3 whitespace-pre-line">{access.instructions}</p>}
            {!order.expired && (
              <>
                <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
                  <Message phone={phone} text={passReady(order)}>
                    Envoyer le lien
                  </Message>
                  <Message phone={phone} text={fullAccess(order, access)} plain>
                    Envoyer les accès
                  </Message>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-x-6">
                  <button type="button" className="link tap" onClick={() => setReplacing(true)}>
                    Changer les accès
                  </button>
                  {order.expiresAt && new Date(order.expiresAt).getTime() - now < 7 * DAY && !order.renewal && (
                    <Message phone={phone} text={endingSoon(order)} plain>
                      Proposer de renouveler
                    </Message>
                  )}
                </div>
              </>
            )}
            {order.renewed && <p className="mt-3 font-bold">Ce pass a été renouvelé.</p>}
          </section>
        )}

        <section className="paper pad">
          <h2 className="pad-title">Bon de commande</h2>
          <dl className="mt-3">
            <Line label="Client">{order.customerName}</Line>
            <Line label="WhatsApp" copy={`+${phone}`}>
              {formatPhone(phone)}
            </Line>
            <Line label="Formule">{keepUnits(order.planName)}</Line>
            <Line label="Prix">{formatPrice(order.priceCents)}</Line>
            {order.note && <Line label="Précision">{order.note}</Line>}
            <Line label="Référence">{order.reference}</Line>
            {order.previous && <Line label="Prolonge">{order.previous.reference}</Line>}
            <Line label="Commandé">{formatMoment(order.createdAt)}</Line>
            {order.paidAt && <Line label="Payé">{formatMoment(order.paidAt)}</Line>}
            {payment && order.status !== 'PENDING' && (
              <Line label={PAYMENTS[payment.method]}>
                <span className="code">{payment.reference}</span>
              </Line>
            )}
            {order.deliveredAt && <Line label="Livré">{formatMoment(order.deliveredAt)}</Line>}
          </dl>
          <div className="mt-3 flex flex-wrap items-center gap-x-6">
            <Message phone={phone} text={`Bonjour, à propos de votre commande ${order.reference} : `} plain>
              Écrire
            </Message>
            <a href={`tel:+${phone}`} className="link tap">
              Appeler
            </a>
            <a href={`/commande/${order.token}`} target="_blank" rel="noreferrer" className="link tap">
              Voir comme le client
            </a>
          </div>
        </section>

        <Extras key={`${order.expiresAt}${order.privateNote}`} order={order} busy={busy} change={change} />
        {problem && (
          <p role="alert" className="bg-[#17130a] p-4 font-medium text-white">
            {problem}
          </p>
        )}
      </div>
    </article>
  );
}

/** Un client a signalé un problème : lui répondre le règle. */
function Ticket({ order, path }: { order: SellerOrder; path: string }) {
  const { busy, error, submit } = useForm(async (form) => {
    putSeller(
      path,
      await seller<SellerOrder>(`${path}/ticket`, 'POST', {
        reply: String(form.get('reply') ?? '').trim() || undefined,
      }),
    );
    refreshSeller();
  });
  const ticket = order.ticket!;
  return (
    <section className="paper pad">
      <h2 className="pad-title text-stamp">Problème signalé</h2>
      <p className="mt-3 text-lg font-bold">{TICKETS[ticket.kind]}</p>
      {ticket.message && <p className="mt-1 whitespace-pre-line">{ticket.message}</p>}
      <p className="mt-3 text-[0.9375rem] text-soft">
        Si le mot de passe a changé, corrigez-le d’abord dans le stock ou avec « Changer les accès ».
      </p>
      <form onSubmit={submit} className="mt-4">
        <label className="field">
          <span className="field-label">Votre réponse, visible sur son pass</span>
          <textarea
            name="reply"
            rows={2}
            maxLength={500}
            placeholder="Le mot de passe est à jour, réessayez."
            className="input"
          />
        </label>
        <FormNote error={error} />
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button className="btn" disabled={busy} aria-busy={busy}>
            Marquer comme réglé
          </button>
          <Message phone={order.customerPhone} text={accessChanged(order)}>
            Accès changés
          </Message>
        </div>
      </form>
    </section>
  );
}

/** Le jour choisi, à la dernière minute, à l'heure de Kinshasa. */
const endOfDay = (day: string) => new Date(`${day}T23:59:00+01:00`).toISOString();
const dayOf = (date: string) =>
  new Date(new Date(date).getTime() + 3_600_000).toISOString().slice(0, 10);

function Extras({
  order,
  busy,
  change,
}: {
  order: SellerOrder;
  busy: boolean;
  change: (data: object) => Promise<void>;
}) {
  const [note, setNote] = useState(order.privateNote ?? '');
  const [end, setEnd] = useState(order.expiresAt ? dayOf(order.expiresAt) : '');
  const [asking, setAsking] = useState(false);
  const { status } = order;
  return (
    <details className="paper slip pad">
      <summary>
        <span className="text-lg font-bold tracking-[-0.02em] [font-stretch:118%]">
          Note, date de fin, annulation
        </span>
      </summary>
      <div className="grid gap-6 px-[clamp(1.15rem,5cqw,2.25rem)] pb-6">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void change({ privateNote: note });
          }}
        >
          <label className="field">
            <span className="field-label">Note pour vous seul</span>
            <textarea
              rows={2}
              maxLength={1000}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              className="input"
            />
          </label>
          {note !== (order.privateNote ?? '') && (
            <button className="btn btn-line mt-3" disabled={busy}>
              Enregistrer la note
            </button>
          )}
        </form>
        {status === 'DELIVERED' && order.expiresAt && (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void change({ expiresAt: endOfDay(end) });
            }}
          >
            <label className="field max-w-xs">
              <span className="field-label">Date de fin</span>
              <input
                type="date"
                required
                value={end}
                onChange={(event) => setEnd(event.target.value)}
                className="input"
              />
            </label>
            {end && end !== dayOf(order.expiresAt) && (
              <button className="btn btn-line mt-3" disabled={busy}>
                Changer la date
              </button>
            )}
          </form>
        )}
        <div className="flex flex-wrap items-center gap-x-6">
          {status === 'PAID' && (
            <button
              type="button"
              className="link tap"
              disabled={busy}
              onClick={() => void change({ status: 'PENDING' })}
            >
              Remettre en attente de paiement
            </button>
          )}
          {status === 'CANCELLED' ? (
            <button
              type="button"
              className="link tap"
              disabled={busy}
              onClick={() => void change({ status: 'PENDING' })}
            >
              Rouvrir la commande
            </button>
          ) : asking ? (
            <>
              <span>
                {status === 'DELIVERED'
                  ? 'Le client perdra ses accès.'
                  : 'Le client verra sa commande annulée.'}
              </span>
              <button
                type="button"
                className="link tap text-stamp"
                disabled={busy}
                onClick={() => void change({ status: 'CANCELLED' }).then(() => setAsking(false))}
              >
                Oui, annuler
              </button>
              <button type="button" className="link tap" onClick={() => setAsking(false)}>
                Non
              </button>
            </>
          ) : (
            <button type="button" className="link tap" onClick={() => setAsking(true)}>
              Annuler la commande
            </button>
          )}
        </div>
      </div>
    </details>
  );
}
