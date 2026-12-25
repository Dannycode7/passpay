'use client';

import { useRouter } from 'next/navigation';
import {
  type SubmitEvent,
  useState,
  useSyncExternalStore,
  ViewTransition,
} from 'react';
import { api, errorText } from '@/lib/api';
import {
  formatDuration,
  formatFrancs,
  formatPhone,
  formatPrice,
  keepUnits,
  PHONE_PATTERN,
} from '@/lib/format';
import { setProfile, useProfile } from '@/lib/profile';
import { saveOrder } from '@/lib/saved-orders';
import type { Service, Shop, TrackedOrder } from '@/lib/types';
import { Pass } from './pass';
import { Printer } from './printer';

const never = () => () => {};
/** Formule demandée depuis l'accueil : `?formule=2`. */
const useAskedPlan = () =>
  useSyncExternalStore(
    never,
    () => Number(new URLSearchParams(location.search).get('formule')) - 1,
    () => 0,
  );

/** Le pass posé sur le comptoir, à côté de son bon de commande. */
export function OrderDesk({ service, shop }: { service: Service; shop: Shop }) {
  const router = useRouter();
  const profile = useProfile();
  const asked = useAskedPlan();
  const [picked, setPicked] = useState<number | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  const { plans } = service;
  const at = picked ?? (plans[asked] ? asked : 0);
  const plan = plans[at];
  const known = profile && !editing ? profile : null;

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError('');
    setSending(true);
    try {
      const order = await api<TrackedOrder>('/orders', 'POST', {
        planId: plan.id,
        customerName: known?.name ?? form.get('name'),
        customerPhone: known?.phone ?? form.get('phone'),
        note: form.get('note') || undefined,
      });
      saveOrder({
        token: order.token,
        reference: order.reference,
        title: `${order.serviceName}, ${order.planName}`,
        createdAt: order.createdAt,
      });
      if (profile && !order.hasAccount) setProfile(null);
      router.push(`/commande/${order.token}`);
    } catch (reason) {
      setError(errorText(reason));
      setSending(false);
    }
  }

  return (
    <div className="grid items-start gap-x-[clamp(1.5rem,5vw,5rem)] md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
      <div className="mx-auto w-[min(56vw,15rem)] rotate-[-3deg] will-change-transform max-md:[&_.pass-stub]:hidden md:sticky md:top-8 md:w-full md:max-w-[24rem]">
        <ViewTransition name={`pass-${service.slug}`} share="pass" default="none">
          <Pass name={service.name} look={service} as="h1">
            <div className="pass-row">
              <span>{keepUnits(plan.name)}</span>
              <span className="pass-price">{formatPrice(plan.priceCents)}</span>
            </div>
          </Pass>
        </ViewTransition>
      </div>

      <div className="pad-host relative -mt-5 md:mt-0">
        <form onSubmit={submit} className="paper pad">
          <h2 className="pad-title">Bon de commande</h2>
          <p className="mt-2 mb-5 text-soft">{service.description}</p>

          <fieldset disabled={sending}>
            <legend className="field-label">Formule</legend>
            <div className="mt-1 border-t-[1.5px] border-[#17130a26]">
              {plans.map((option, i) => (
                <label key={option.id} className="choice items-start">
                  <input
                    type="radio"
                    name="plan"
                    value={option.id}
                    checked={i === at}
                    onChange={() => setPicked(i)}
                    className="mt-0.5"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-baseline justify-between gap-x-4 text-lg leading-snug font-bold">
                      {keepUnits(option.name)}
                      <span className="whitespace-nowrap [font-stretch:115%]">
                        {formatPrice(option.priceCents)}
                      </span>
                    </span>
                    <span className="mt-0.5 block text-[0.9375rem] leading-snug text-soft">
                      {[
                        ...option.features,
                        ...(/\d/.test(option.name) ? [] : [formatDuration(option.durationDays)]),
                      ].map((feature, n, all) => (
                        <span key={feature} className="inline-block whitespace-pre-wrap">
                          {keepUnits(feature)}
                          {n < all.length - 1 && '\u00a0· '}
                        </span>
                      ))}
                    </span>
                  </span>
                </label>
              ))}
            </div>

            <div className="mt-6 grid gap-x-6 gap-y-5 sm:grid-cols-2">
              {known ? (
                <div className="flex flex-wrap items-center justify-between gap-x-6 sm:col-span-2">
                  <p>
                    Au nom de <b>{known.name}</b>,{' '}
                    <span className="whitespace-nowrap">{formatPhone(known.phone)}</span>
                  </p>
                  <button type="button" className="link tap" onClick={() => setEditing(true)}>
                    Modifier
                  </button>
                </div>
              ) : (
                <>
                  <label className="field">
                    <span className="field-label">Votre nom</span>
                    <input
                      name="name"
                      autoComplete="name"
                      required
                      minLength={2}
                      maxLength={80}
                      defaultValue={profile?.name}
                      className="input"
                    />
                  </label>
                  <label className="field">
                    <span className="field-label">Votre numéro WhatsApp</span>
                    <input
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      required
                      minLength={9}
                      maxLength={20}
                      pattern={PHONE_PATTERN}
                      title="Un numéro complet, par exemple 085 555 01 23"
                      placeholder="085 555 01 23"
                      defaultValue={profile ? formatPhone(profile.phone) : undefined}
                      className="input"
                    />
                  </label>
                </>
              )}
              <details className="sm:col-span-2">
                <summary className="link tap list-none">Ajouter une précision</summary>
                <label className="field mt-1">
                  <span className="field-label">
                    Par exemple le nom à donner au profil
                  </span>
                  <textarea name="note" rows={2} maxLength={500} className="input" />
                </label>
              </details>
            </div>
          </fieldset>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border-t-[3px] border-ink pt-5">
            <p>
              <span className="block text-[2.1rem] leading-none font-bold tracking-[-0.045em] [font-stretch:122%]">
                {formatPrice(plan.priceCents)}
              </span>
              {shop.cdfRate && (
                <span className="mt-1.5 block text-soft">
                  environ {formatFrancs(plan.priceCents, shop.cdfRate)}
                </span>
              )}
            </p>
            <button className="btn grow sm:grow-0" aria-busy={sending} disabled={sending}>
              {sending ? 'Envoi du bon' : 'Commander'}
            </button>
          </div>
          <p className="mt-3 text-[0.9375rem] text-soft">
            Vous payez à l’étape suivante. Rien n’est débité ici.
          </p>
          {error && (
            <p role="alert" className="mt-4 border-l-0 bg-[#17130a] p-4 font-medium text-white">
              {error}
            </p>
          )}
        </form>
        {sending && (
          <Printer title={`${service.name}, ${plan.name}`}>
            <p>{formatPrice(plan.priceCents)}</p>
          </Printer>
        )}
      </div>
    </div>
  );
}
