'use client';

import Link from 'next/link';
import { type ReactNode, useEffect, useState } from 'react';
import { api, errorText, whatsappLink } from '@/lib/api';
import {
  formatDay,
  formatMoment,
  formatPhone,
  formatPrice,
  keepUnits,
} from '@/lib/format';
import { useProfile } from '@/lib/profile';
import { saveOrder } from '@/lib/saved-orders';
import {
  PAYMENTS,
  type Service,
  type Shop,
  type TrackedOrder,
} from '@/lib/types';
import { WhatsApp } from '../icons';
import { Notify } from '../notify';
import { Pass } from '../pass';
import { PassStrip } from '../pass-strip';
import { Printer } from '../printer';
import { AccessSheet } from './access-sheet';
import { PaymentSheet } from './payment-sheet';
import { useOrder } from './use-order';

const HEADLINE = {
  unpaid: 'Il reste à payer',
  claimed: 'On vérifie votre paiement',
  paid: 'Vos accès arrivent',
  ready: 'Votre pass est prêt',
  over: 'Ce pass est terminé',
  cancelled: 'Commande annulée',
};
type Step = keyof typeof HEADLINE;

const stepOf = (order: TrackedOrder): Step =>
  order.status === 'CANCELLED'
    ? 'cancelled'
    : order.status === 'DELIVERED'
      ? order.expired
        ? 'over'
        : 'ready'
      : order.status === 'PAID'
        ? 'paid'
        : order.payment
          ? 'claimed'
          : 'unpaid';

/** Un exemplaire replié : son titre et son tampon, le détail en l'ouvrant. */
const Slip = ({
  tone,
  title,
  mark,
  children,
}: {
  tone: string;
  title: string;
  mark?: ReactNode;
  children: ReactNode;
}) => (
  <details className={`paper slip ${tone}`}>
    <summary>
      <span className="text-lg font-bold tracking-[-0.02em] [font-stretch:118%]">{title}</span>
      {mark}
    </summary>
    <dl className="px-[clamp(1.15rem,5cqw,2.25rem)] pb-5">{children}</dl>
  </details>
);

const Entry = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="entry">
    <dt>{label}</dt>
    <dd>{children}</dd>
  </div>
);

export function Tracker({
  token,
  services,
  shop,
}: {
  token: string;
  services: Service[];
  shop: Shop;
}) {
  const { order, error, setOrder, reload } = useOrder(token);
  const profile = useProfile();

  // Le lien reste sur l'appareil, même ouvert depuis WhatsApp.
  useEffect(() => {
    if (!order) return;
    saveOrder({
      token,
      reference: order.reference,
      title: `${order.serviceName}, ${order.planName}`,
      createdAt: order.createdAt,
    });
  }, [order, token]);

  if (!order) {
    return error && error.status !== 0 && error.status < 500 ? (
      <div className="max-w-xl">
        <h1 className="display title">Commande introuvable</h1>
        <p className="lead mt-5">
          Vérifiez que le lien est complet. Vous pouvez aussi nous envoyer votre référence, qui
          commence par PP.
        </p>
        <a className="btn mt-7" href={whatsappLink(shop.whatsapp, 'Bonjour, je cherche ma commande : ')}>
          <WhatsApp /> Écrire sur WhatsApp
        </a>
      </div>
    ) : (
      <div className="mx-auto w-full max-w-lg">
        <h1 className="sr-only">Suivi de commande</h1>
        <Printer title="On sort votre commande" />
        {error && (
          <button type="button" className="btn mt-6" onClick={() => void reload()}>
            Réessayer
          </button>
        )}
      </div>
    );
  }

  const step = stepOf(order);
  const { payment } = order;
  const paid = order.paidAt || step === 'ready' || step === 'over' || step === 'paid';

  const orderSlip = (
    <Slip
      key="order"
      tone="pad"
      title="Bon de commande"
      mark={<span className="text-[0.9375rem]">{order.reference}</span>}
    >
      <Entry label="Référence">{order.reference}</Entry>
      <Entry label="Date">{formatMoment(order.createdAt)}</Entry>
      <Entry label="Pass">{order.serviceName}</Entry>
      <Entry label="Formule">{keepUnits(order.planName)}</Entry>
      <Entry label="Prix">{formatPrice(order.priceCents)}</Entry>
      <Entry label="Nom">{order.customerName}</Entry>
      <Entry label="WhatsApp">{formatPhone(order.customerPhone)}</Entry>
      {order.note && <Entry label="Précision">{order.note}</Entry>}
      {order.renews && (
        <Entry label="Prolonge">
          <Link className="underline" href={`/commande/${order.renews.token}`}>
            {order.renews.reference}
          </Link>
        </Entry>
      )}
    </Slip>
  );
  const paymentSlip = paid && (
    <Slip
      key="payment"
      tone="pad pad-yellow"
      title="Paiement"
      mark={<span className="stamp stamp-in text-[1.15rem]">Payé</span>}
    >
      <Entry label="Montant">{formatPrice(order.priceCents)}</Entry>
      {payment && <Entry label="Par">{PAYMENTS[payment.method]}</Entry>}
      {payment && <Entry label="Transaction">{payment.reference}</Entry>}
      {order.paidAt && <Entry label="Reçu le">{formatDay(order.paidAt)}</Entry>}
    </Slip>
  );

  return (
    <>
      <div className="no-print grid items-start gap-x-[clamp(1.5rem,5vw,5rem)] gap-y-6 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <div className="sticky top-8 mx-auto hidden w-full max-w-[22rem] rotate-[-3deg] will-change-transform md:block">
          <Pass name={order.serviceName} look={order.service}>
            <div className="pass-row">
              <span>{keepUnits(order.planName)}</span>
              <span className="pass-price">{formatPrice(order.priceCents)}</span>
            </div>
          </Pass>
          {step === 'cancelled' && (
            <span className="stamp stamp-in absolute top-[38%] left-[8%] bg-white/85 text-[2.6rem]">
              Annulé
            </span>
          )}
        </div>

        <div className="min-w-0">
          <h1 className="display title" aria-live="polite">
            {HEADLINE[step]}
          </h1>
          <p className="lead mt-3 mb-7">
            {step === 'unpaid' && `Commande ${order.reference}, au nom de ${order.customerName}.`}
            {step === 'claimed' && 'Rien d’autre à faire pour l’instant.'}
            {step === 'paid' && 'Votre paiement est reçu. On vous prépare un accès.'}
            {step === 'ready' && 'Ouvrez le service, choisissez « S’identifier », puis recopiez vos accès.'}
            {step === 'over' && 'Vous pouvez le relancer quand vous voulez.'}
            {step === 'cancelled' && 'Si vous aviez déjà payé, écrivez-nous avec votre référence.'}
          </p>

          <div className="pad-host grid gap-4">
            <div className="md:hidden">
              <PassStrip name={order.serviceName} look={order.service} />
              <div className="-mt-4" />
            </div>

            {(step === 'unpaid' || step === 'claimed') && (
              <PaymentSheet order={order} shop={shop} onChange={setOrder} />
            )}
            {step === 'paid' && (
              <section className="paper pad pad-pink">
                <h2 className="pad-title">Vos accès</h2>
                <p className="mt-3 max-w-[46ch]">
                  Ils s’afficheront ici. Vous pouvez fermer la page : votre lien reste le même.
                </p>
                <div className="mt-5">
                  <Notify
                    path={`/orders/${token}/push`}
                    label="Me prévenir quand c’est prêt"
                    done="Vous serez prévenu sur cet appareil"
                  />
                </div>
              </section>
            )}
            {(step === 'ready' || step === 'over') && (
              <AccessSheet
                order={order}
                services={services}
                onChange={setOrder}
                notifyPath={`/orders/${token}/push`}
              />
            )}
            {paymentSlip}
            {orderSlip}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-1">
            <a
              className="link tap gap-2"
              href={whatsappLink(shop.whatsapp, `Bonjour, à propos de ma commande ${order.reference} : `)}
            >
              <WhatsApp /> Nous écrire
            </a>
            {paid && (
              <button type="button" className="link tap" onClick={() => window.print()}>
                Imprimer le reçu
              </button>
            )}
            {step === 'unpaid' && <CancelOrder token={token} onChange={setOrder} />}
            {step === 'cancelled' && (
              <Link className="link tap" href="/#abonnements">
                Voir les abonnements
              </Link>
            )}
          </div>

          {!order.hasAccount && profile === null && step !== 'cancelled' && (
            <aside className="mt-10 border-t-[7px] border-(--rod) pt-5">
              <h2 className="text-xl">Gardez ce pass sous la main</h2>
              <p className="mt-1 max-w-[52ch]">
                Pour l’instant, il est seulement sur cet appareil. Avec un compte, vous le retrouvez
                partout, même si vous perdez le lien.
              </p>
              <Link href="/inscription" className="btn mt-4">
                Créer mon compte
              </Link>
            </aside>
          )}
        </div>
      </div>
      {paid && <Receipt order={order} shop={shop} />}
    </>
  );
}

function CancelOrder({
  token,
  onChange,
}: {
  token: string;
  onChange: (order: TrackedOrder) => void;
}) {
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState('');
  if (!asking) {
    return (
      <button type="button" className="link tap" onClick={() => setAsking(true)}>
        Annuler la commande
      </button>
    );
  }
  return (
    <span className="flex flex-wrap items-center gap-x-5">
      <span>{error || 'Annuler pour de bon\u00a0?'}</span>
      <button
        type="button"
        className="link tap"
        onClick={async () => {
          try {
            onChange(await api<TrackedOrder>(`/orders/${token}/cancel`, 'POST', {}));
          } catch (reason) {
            setError(errorText(reason));
          }
        }}
      >
        Oui, annuler
      </button>
      <button type="button" className="link tap" onClick={() => setAsking(false)}>
        Non, la garder
      </button>
    </span>
  );
}

/** Visible seulement à l'impression, sans aucun identifiant. */
const Receipt = ({ order, shop }: { order: TrackedOrder; shop: Shop }) => (
  <section className="mx-auto hidden max-w-md p-6 text-black print:block">
    <p className="text-3xl font-bold tracking-[-0.045em] [font-stretch:125%]">PassPay</p>
    <h2 className="mt-6 text-xl">Reçu {order.reference}</h2>
    <dl className="mt-3">
      <Entry label="Date">{formatDay(order.paidAt ?? order.createdAt)}</Entry>
      <Entry label="Client">{order.customerName}</Entry>
      <Entry label="Pass">{order.serviceName}</Entry>
      <Entry label="Formule">{order.planName}</Entry>
      {order.expiresAt && <Entry label="Valable jusqu’au">{formatDay(order.expiresAt)}</Entry>}
      {order.payment && (
        <Entry label="Payé par">
          {PAYMENTS[order.payment.method]}, {order.payment.reference}
        </Entry>
      )}
      <Entry label="Total">{formatPrice(order.priceCents)}</Entry>
    </dl>
    <p className="mt-6 text-sm">Contact : WhatsApp {formatPhone(shop.whatsapp)}</p>
  </section>
);
