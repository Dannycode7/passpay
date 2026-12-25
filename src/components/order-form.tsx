'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { request } from '@/lib/api';
import { formatDuration, formatPrice } from '@/lib/format';
import { saveOrder } from '@/lib/saved-orders';
import type { Plan, TrackedOrder } from '@/lib/types';

export function OrderForm({ serviceName, plans }: { serviceName: string; plans: Plan[] }) {
  const router = useRouter();
  const [planId, setPlanId] = useState(plans[0].id);
  const [sending, setSending] = useState(false);
  const [slow, setSlow] = useState(false);
  const [error, setError] = useState('');
  const plan = plans.find((p) => p.id === planId) ?? plans[0];

  useEffect(() => {
    if (!sending) return;
    const timer = setTimeout(() => setSlow(true), 5000);
    return () => clearTimeout(timer);
  }, [sending]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSending(true);
    setError('');
    try {
      const order = await request<TrackedOrder>('/orders', {
        method: 'POST',
        body: JSON.stringify({
          planId: plan.id,
          customerName: form.get('name'),
          customerPhone: form.get('phone'),
          note: form.get('note') || undefined,
        }),
      });
      saveOrder({
        token: order.token,
        reference: order.reference,
        title: `${order.serviceName}, ${order.planName}`,
        createdAt: order.createdAt,
      });
      router.push(`/commande/${order.token}`);
    } catch (e) {
      setError((e as Error).message);
      setSending(false);
      setSlow(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-8">
      <fieldset>
        <legend className="text-xl font-semibold">Votre formule</legend>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {plans.map((p) => (
            <label
              key={p.id}
              className="flex cursor-pointer flex-col rounded-xl border-2 border-line p-4 transition-colors hover:border-soft has-checked:border-brand has-checked:bg-tint has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand"
            >
              <span className="flex items-start justify-between gap-3">
                <span className="font-semibold">{p.name}</span>
                <input
                  type="radio"
                  name="plan"
                  value={p.id}
                  checked={p.id === plan.id}
                  onChange={() => setPlanId(p.id)}
                  className="mt-1 size-4 accent-brand"
                />
              </span>
              <span className="mt-1 text-2xl font-bold tabular-nums">{formatPrice(p.priceCents)}</span>
              <span className="text-soft">pour {formatDuration(p.durationDays)}</span>
              {p.features.length > 0 && (
                <span className="mt-3 text-[15px]">{p.features.join(' · ')}</span>
              )}
            </label>
          ))}
        </div>
      </fieldset>

      <h2 className="mt-8 text-xl font-semibold">Vos coordonnées</h2>
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block font-medium">Nom</span>
          <input name="name" required minLength={2} maxLength={80} autoComplete="name" className="field" />
        </label>
        <label className="block">
          <span className="mb-1.5 block font-medium">Numéro WhatsApp</span>
          <input
            name="phone"
            type="tel"
            required
            maxLength={30}
            autoComplete="tel"
            placeholder="085 000 00 00"
            className="field"
          />
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1.5 block font-medium">
            Une précision ? <span className="font-normal text-soft">(facultatif)</span>
          </span>
          <textarea name="note" rows={2} maxLength={500} className="field" />
        </label>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-lg bg-bad-tint px-4 py-3 text-bad">
          {error}
        </p>
      )}
      <button type="submit" disabled={sending} className="btn mt-6 w-full text-lg sm:w-auto">
        {sending ? 'Envoi en cours…' : `Commander à ${formatPrice(plan.priceCents)}`}
      </button>
      <p aria-live="polite" className="mt-3 text-[15px] text-soft">
        {slow
          ? 'Le serveur se réveille, cela peut prendre une minute. Gardez cette page ouverte.'
          : `Vous ne payez rien maintenant : on convient du paiement de ${serviceName} sur WhatsApp.`}
      </p>
    </form>
  );
}
