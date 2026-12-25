'use client';

import Link from 'next/link';
import { type ReactNode, useState } from 'react';
import { putSeller, refreshSeller, seller, type SellerOrder, type StockAccount, useSeller } from '@/lib/admin';
import { useForm } from '@/lib/use-form';
import { FormNote } from '../form-note';

const text = (form: FormData, name: string) =>
  String(form.get(name) ?? '').trim() || undefined;

const Choice = ({
  value,
  picked,
  onPick,
  title,
  children,
}: {
  value: string;
  picked: string;
  onPick: (value: string) => void;
  title: string;
  children?: ReactNode;
}) => (
  <label className="choice items-start">
    <input
      type="radio"
      name="source"
      className="mt-0.5"
      checked={picked === value}
      onChange={() => onPick(value)}
    />
    <span>
      <b className="block leading-snug">{title}</b>
      {children && <span className="block text-[0.9375rem] leading-snug text-soft">{children}</span>}
    </span>
  </label>
);

/** Donner un accès : un profil du stock, les mêmes qu'avant, ou une saisie à la main. */
export function Deliver({
  order,
  onDone,
}: {
  order: SellerOrder;
  onDone: () => void;
}) {
  const { data: stock } = useSeller<StockAccount[]>('/stock');
  const [choice, setChoice] = useState<string | null>(null);
  const replacing = order.status === 'DELIVERED';
  const { previous } = order;
  const canKeep = !replacing && !!(previous?.slotId || previous?.credentials);

  const free = (stock ?? [])
    .filter(({ service }) => service.slug === order.service?.slug)
    .flatMap(({ id, label, slots }) =>
      slots
        .filter((slot) => !slot.holder && slot.id !== order.slotId)
        .map((slot) => ({ accountId: id, label, slot })),
    )
    .sort((a, b) => Number(!!a.slot.staleOf) - Number(!!b.slot.staleOf));
  const suggested = canKeep ? 'same' : free[0] && !free[0].slot.staleOf ? free[0].slot.id : 'manual';
  const picked = choice ?? suggested;
  const typed = !order.slotId ? order.credentials : null;

  const { busy, error, submit } = useForm(async (form) => {
    const access =
      picked === 'manual'
        ? {
            email: text(form, 'email'),
            password: String(form.get('password')),
            profile: text(form, 'profile'),
            pin: text(form, 'pin'),
            instructions: text(form, 'instructions'),
          }
        : picked === 'same'
          ? previous!.slotId
            ? { slotId: previous!.slotId }
            : previous!.credentials
          : { slotId: picked };
    const updated = await seller<SellerOrder>(`/orders/${order.id}/deliver`, 'POST', access);
    putSeller(`/orders/${order.id}`, updated);
    refreshSeller();
    onDone();
  });

  if (!stock) return <p className="mt-4">Un instant.</p>;
  return (
    <form onSubmit={submit}>
      <fieldset disabled={busy} className="mt-3">
        <legend className="sr-only">Accès à donner</legend>
        {canKeep && (
          <Choice value="same" picked={picked} onPick={setChoice} title="Garder les mêmes accès">
            Ceux de {previous!.reference}. Les nouveaux jours s’ajoutent à la suite.
          </Choice>
        )}
        {free.map(({ accountId, label, slot }) => (
          <Choice
            key={slot.id}
            value={slot.id}
            picked={picked}
            onPick={setChoice}
            title={`${label}, profil ${slot.profile}`}
          >
            {slot.staleOf && (
              <>
                {slot.staleOf} connaît encore le code PIN.{' '}
                <Link href={`/admin/stock?compte=${accountId}`} className="link">
                  Le changer
                </Link>
              </>
            )}
          </Choice>
        ))}
        <Choice value="manual" picked={picked} onPick={setChoice} title="Saisir à la main">
          {!free.length && 'Aucun profil libre dans le stock pour ce service.'}
        </Choice>

        {picked === 'manual' && (
          <div className="mt-5 grid gap-x-6 gap-y-5 sm:grid-cols-2">
            <label className="field sm:col-span-2">
              <span className="field-label">E-mail ou identifiant</span>
              <input
                name="email"
                required
                minLength={3}
                maxLength={200}
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                defaultValue={typed?.email}
                className="input"
              />
            </label>
            <label className="field sm:col-span-2">
              <span className="field-label">Mot de passe</span>
              <input
                name="password"
                required
                maxLength={200}
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                defaultValue={typed?.password}
                className="input code"
              />
            </label>
            <label className="field">
              <span className="field-label">Profil</span>
              <input
                name="profile"
                maxLength={80}
                autoComplete="off"
                defaultValue={typed?.profile}
                className="input"
              />
            </label>
            <label className="field">
              <span className="field-label">Code PIN</span>
              <input
                name="pin"
                maxLength={20}
                autoComplete="off"
                inputMode="numeric"
                defaultValue={typed?.pin}
                className="input code"
              />
            </label>
            <label className="field sm:col-span-2">
              <span className="field-label">Consigne pour le client (facultatif)</span>
              <textarea
                name="instructions"
                rows={2}
                maxLength={1000}
                defaultValue={typed?.instructions}
                className="input"
              />
            </label>
          </div>
        )}
      </fieldset>
      <FormNote error={error} />
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
        <button className="btn grow sm:grow-0" disabled={busy} aria-busy={busy}>
          {busy ? 'Un instant' : replacing ? 'Remplacer les accès' : 'Livrer au client'}
        </button>
        {replacing && (
          <button type="button" className="link tap" onClick={onDone}>
            Annuler
          </button>
        )}
      </div>
    </form>
  );
}
