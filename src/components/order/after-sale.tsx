'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { type SubmitEvent, useState } from 'react';
import { api, errorText } from '@/lib/api';
import { DAY, formatPrice, formatShortDay, keepUnits } from '@/lib/format';
import { saveOrder } from '@/lib/saved-orders';
import {
  type Order,
  type Plan,
  TICKETS,
  type TicketKind,
  type TrackedOrder,
} from '@/lib/types';

/** Renouveler : même service, formule au choix, accès inchangés. */
export function Renew({
  order,
  plans,
  prominent = false,
}: {
  order: Order;
  plans: Plan[];
  prominent?: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [planId, setPlanId] = useState(order.planId ?? plans[0]?.id);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (order.renewal) {
    const ready = order.renewal.status === 'DELIVERED';
    return (
      <Link href={`/commande/${order.renewal.token}`} className="btn">
        {ready ? 'Voir le pass renouvelé' : 'Suivre le renouvellement'}
      </Link>
    );
  }
  if (!plans.length) return null;
  if (!open) {
    return (
      <button
        type="button"
        className={`btn ${prominent ? '' : 'btn-line'}`}
        onClick={() => setOpen(true)}
      >
        Renouveler
      </button>
    );
  }

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const next = await api<TrackedOrder>(`/orders/${order.token}/renew`, 'POST', { planId });
      saveOrder({
        token: next.token,
        reference: next.reference,
        title: `${next.serviceName}, ${next.planName}`,
        createdAt: next.createdAt,
      });
      router.push(`/commande/${next.token}`);
    } catch (reason) {
      setError(errorText(reason));
      setBusy(false);
    }
  }

  const chosen = plans.find(({ id }) => id === planId) ?? plans[0];
  return (
    <form onSubmit={submit} className="w-full">
      <fieldset disabled={busy}>
        <legend className="text-lg font-bold">Renouveler avec quelle formule{'\u00a0'}?</legend>
        <p className="text-[0.9375rem] text-soft">
          {order.expired
            ? 'Le pass repart du jour de sa livraison.'
            : 'Les nouveaux jours s’ajoutent à ceux qui vous restent.'}
        </p>
        <div className="mt-2 border-t-[1.5px] border-[#17130a26]">
          {plans.map((plan) => (
            <label key={plan.id} className="choice">
              <input
                type="radio"
                name="renew"
                checked={plan.id === chosen.id}
                onChange={() => setPlanId(plan.id)}
              />
              <span className="flex-1 leading-snug font-semibold">{keepUnits(plan.name)}</span>
              <b className="whitespace-nowrap">{formatPrice(plan.priceCents)}</b>
            </label>
          ))}
        </div>
      </fieldset>
      {error && (
        <p role="alert" className="mt-4 bg-[#17130a] p-4 font-medium text-white">
          {error}
        </p>
      )}
      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
        <button className="btn grow sm:grow-0" disabled={busy} aria-busy={busy}>
          {busy ? 'Envoi' : `Renouveler pour ${formatPrice(chosen.priceCents)}`}
        </button>
        <button type="button" className="link tap" onClick={() => setOpen(false)}>
          Plus tard
        </button>
      </div>
    </form>
  );
}

/** Un problème : le vendeur est prévenu et répond sur le pass. */
export function Report({
  order,
  onChange,
}: {
  order: Order;
  onChange: (order: TrackedOrder) => void;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  // Une réponse reste affichée deux semaines.
  const [now] = useState(() => Date.now());
  const { ticket } = order;

  if (ticket && !ticket.closedAt) {
    return (
      <div className="w-full border-t-[3px] border-ink pt-4">
        <p className="text-lg font-bold">Problème signalé le {formatShortDay(ticket.createdAt)}</p>
        <p>
          {TICKETS[ticket.kind]}. La réponse s’affichera ici, avec les nouveaux accès s’ils changent.
        </p>
      </div>
    );
  }

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError('');
    try {
      onChange(
        await api<TrackedOrder>(`/orders/${order.token}/tickets`, 'POST', {
          kind: form.get('kind'),
          message: form.get('message') || undefined,
        }),
      );
      setOpen(false);
    } catch (reason) {
      setError(errorText(reason));
    }
    setBusy(false);
  }

  const recent =
    ticket?.closedAt && now - new Date(ticket.closedAt).getTime() < 14 * DAY ? ticket : null;
  return (
    <>
      {recent && !open && (
        <div className="order-first w-full border-y-[3px] border-ink py-4">
          <p className="font-bold">Votre signalement est réglé</p>
          <p>{recent.reply ?? 'Vos accès ont été vérifiés. Réessayez avec ceux de ce pass.'}</p>
        </div>
      )}
      {open ? (
        <form onSubmit={submit} className="w-full border-t-[3px] border-ink pt-4">
          <fieldset disabled={busy}>
            <legend className="float-left w-full text-lg font-bold">
              Que se passe-t-il{'\u00a0'}?
            </legend>
            <div className="clear-both">
              {(Object.keys(TICKETS) as TicketKind[]).map((kind, i) => (
                <label key={kind} className="choice">
                  <input type="radio" name="kind" value={kind} defaultChecked={!i} />
                  <span>{TICKETS[kind]}</span>
                </label>
              ))}
            </div>
            <label className="field mt-4">
              <span className="field-label">Un détail utile (facultatif)</span>
              <textarea
                name="message"
                rows={2}
                maxLength={500}
                placeholder="Le message d’erreur, l’appareil utilisé"
                className="input"
              />
            </label>
          </fieldset>
          {error && (
            <p role="alert" className="mt-4 bg-[#17130a] p-4 font-medium text-white">
              {error}
            </p>
          )}
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
            <button className="btn" disabled={busy} aria-busy={busy}>
              {busy ? 'Envoi' : 'Envoyer'}
            </button>
            <button type="button" className="link tap" onClick={() => setOpen(false)}>
              Annuler
            </button>
          </div>
        </form>
      ) : (
        <button type="button" className="link tap" onClick={() => setOpen(true)}>
          Signaler un problème
        </button>
      )}
    </>
  );
}
