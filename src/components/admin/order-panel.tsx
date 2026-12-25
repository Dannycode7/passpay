'use client';

import { useEffect, useState } from 'react';
import { CopyButton } from '@/components/copy-button';
import { adminRequest } from '@/lib/admin';
import { whatsappLink } from '@/lib/api';
import { formatDay, formatDuration, formatMoment, formatPrice } from '@/lib/format';
import { type AdminOrder, type Credentials, STATUS } from '@/lib/types';

const FIELDS = [
  { name: 'email', label: 'E-mail du compte', required: true, max: 200 },
  { name: 'password', label: 'Mot de passe', required: true, max: 200 },
  { name: 'profile', label: 'Nom du profil', required: false, max: 80 },
  { name: 'pin', label: 'Code PIN du profil', required: false, max: 20 },
] as const;

const asText = (c: Credentials) =>
  [
    `E-mail : ${c.email}`,
    `Mot de passe : ${c.password}`,
    c.profile && `Profil : ${c.profile}`,
    c.pin && `Code PIN : ${c.pin}`,
    c.instructions,
  ]
    .filter(Boolean)
    .join('\n');

export function OrderPanel({ id, onClose }: { id: string; onClose: () => void }) {
  const [order, setOrder] = useState<AdminOrder | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    let active = true;
    adminRequest<AdminOrder>(`/orders/${encodeURIComponent(id)}`)
      .then((value) => active && setOrder(value))
      .catch((e: Error) => active && setError(e.message));
    return () => {
      active = false;
    };
  }, [id]);

  async function run(action: () => Promise<AdminOrder>) {
    setBusy(true);
    setError('');
    try {
      setOrder(await action());
      setEditing(false);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const setStatus = (status: 'PENDING' | 'PAID' | 'CANCELLED') =>
    run(() => adminRequest(`/orders/${id}`, 'PATCH', { status }));

  function deliver(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = Object.fromEntries(
      [...new FormData(event.currentTarget)].filter(([, value]) => value !== ''),
    );
    void run(() => adminRequest(`/orders/${id}/deliver`, 'POST', data));
  }

  const back = (
    <button type="button" onClick={onClose} className="btn-quiet">
      Retour aux commandes
    </button>
  );
  if (!order) {
    return (
      <>
        {back}
        <p aria-live="polite" className="py-16 text-center text-soft">
          {error || 'Chargement de la commande…'}
        </p>
      </>
    );
  }

  const link = `${window.location.origin}/commande/${order.token}`;
  const label = `${order.serviceName}, ${order.planName}`;
  const hello = `Bonjour ${order.customerName}, ici PassPay.`;
  const message =
    order.status === 'DELIVERED'
      ? `${hello} Vos accès ${label} sont prêts : ${link}\nCe lien est privé, ne le partagez pas.`
      : `${hello} Votre commande ${order.reference} (${label}) est à ${formatPrice(order.priceCents)}. Suivi : ${link}`;
  const cancelled = order.status === 'CANCELLED';
  const showForm = !cancelled && (!order.credentials || editing);

  return (
    <>
      {back}
      <div className="mt-6 flex flex-wrap items-baseline justify-between gap-3">
        <h1 className="text-3xl font-bold">{label}</h1>
        <p className="text-lg font-semibold">{STATUS[order.status]}</p>
      </div>
      {error && (
        <p role="alert" className="mt-4 rounded-lg bg-bad-tint px-4 py-3 text-bad">
          {error}
        </p>
      )}

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
        <section className="panel p-5 sm:p-6">
          {order.credentials && !editing && (
            <>
              <h2 className="text-xl font-semibold">Accès livrés</h2>
              <pre className="mt-3 overflow-x-auto whitespace-pre-wrap rounded-lg bg-paper p-4 font-mono">
                {asText(order.credentials)}
              </pre>
              <div className="mt-4 flex flex-wrap gap-3">
                <a
                  className="btn"
                  href={whatsappLink(message, order.customerPhone)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Envoyer le lien sur WhatsApp
                </a>
                <CopyButton value={asText(order.credentials)} label="Copier les accès" />
                <button type="button" className="btn-quiet" onClick={() => setEditing(true)}>
                  Modifier
                </button>
              </div>
            </>
          )}
          {showForm && (
            <form onSubmit={deliver}>
              <h2 className="text-xl font-semibold">
                {editing ? 'Modifier les accès' : 'Livrer les accès'}
              </h2>
              <p className="mt-1 text-soft">
                {editing
                  ? 'Le client verra les nouveaux accès sur sa page. La date de fin ne change pas.'
                  : `Le client les verra sur sa page privée pendant ${formatDuration(order.durationDays)}.`}
              </p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {FIELDS.map((field) => (
                  <label key={field.name} className="block">
                    <span className="mb-1.5 block font-medium">
                      {field.label}
                      {!field.required && <span className="font-normal text-soft"> (facultatif)</span>}
                    </span>
                    <input
                      name={field.name}
                      required={field.required}
                      maxLength={field.max}
                      defaultValue={order.credentials?.[field.name] ?? ''}
                      autoComplete="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      className="field"
                    />
                  </label>
                ))}
                <label className="block sm:col-span-2">
                  <span className="mb-1.5 block font-medium">
                    Consignes <span className="font-normal text-soft">(facultatif)</span>
                  </span>
                  <textarea
                    name="instructions"
                    rows={3}
                    maxLength={1000}
                    defaultValue={
                      order.credentials
                        ? (order.credentials.instructions ?? '')
                        : 'Utilisez uniquement votre profil et ne changez pas le mot de passe.'
                    }
                    className="field"
                  />
                </label>
              </div>
              <div className="mt-5 flex flex-wrap gap-3">
                <button type="submit" disabled={busy} className="btn">
                  {busy ? 'Enregistrement…' : editing ? 'Enregistrer' : 'Livrer les accès'}
                </button>
                {editing && (
                  <button type="button" className="btn-quiet" onClick={() => setEditing(false)}>
                    Ne rien changer
                  </button>
                )}
              </div>
            </form>
          )}
          {cancelled && <p>Cette commande est annulée. Le client ne voit aucun accès.</p>}
        </section>

        <aside className="panel p-5 sm:p-6">
          <h2 className="text-xl font-semibold">Client</h2>
          <p className="mt-3 font-medium">{order.customerName}</p>
          <p className="text-soft">+{order.customerPhone}</p>
          {order.note && <p className="mt-3 whitespace-pre-line rounded-lg bg-paper p-3">{order.note}</p>}
          <div className="mt-4 grid gap-2">
            {order.status !== 'DELIVERED' && (
              <a
                className="btn-quiet"
                href={whatsappLink(message, order.customerPhone)}
                target="_blank"
                rel="noopener noreferrer"
              >
                Écrire au client
              </a>
            )}
            <CopyButton value={link} label="Copier le lien du client" />
            {order.status === 'PENDING' && (
              <button type="button" disabled={busy} className="btn-quiet" onClick={() => setStatus('PAID')}>
                Marquer comme payée
              </button>
            )}
            {cancelled ? (
              <button type="button" disabled={busy} className="btn-quiet" onClick={() => setStatus('PENDING')}>
                Rouvrir la commande
              </button>
            ) : (
              <button
                type="button"
                disabled={busy}
                className="btn-quiet text-bad"
                onClick={() => {
                  const warning = order.hasCredentials
                    ? 'Annuler cette commande ? Les accès enregistrés seront effacés.'
                    : 'Annuler cette commande ?';
                  if (window.confirm(warning)) void setStatus('CANCELLED');
                }}
              >
                Annuler la commande
              </button>
            )}
          </div>
          <dl className="mt-5 grid gap-3 border-t border-line pt-5 text-[15px]">
            {[
              ['Référence', order.reference],
              ['Prix', formatPrice(order.priceCents)],
              ['Commandée', formatMoment(order.createdAt)],
              ['Alerte automatique', order.notifiedAt ? 'Envoyée' : 'Non envoyée'],
              ...(order.expiresAt ? [['Fin de l’abonnement', formatDay(order.expiresAt)]] : []),
            ].map(([name, value]) => (
              <div key={name} className="flex justify-between gap-3">
                <dt className="text-soft">{name}</dt>
                <dd className="text-right font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>
    </>
  );
}
