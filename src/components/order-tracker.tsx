'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { CopyButton } from '@/components/copy-button';
import { ApiError, request, whatsappLink } from '@/lib/api';
import { formatDay, formatDuration, formatPrice } from '@/lib/format';
import type { Credentials, TrackedOrder } from '@/lib/types';

const FIELDS: [keyof Credentials, string][] = [
  ['email', 'E-mail'],
  ['password', 'Mot de passe'],
  ['profile', 'Profil'],
  ['pin', 'Code PIN du profil'],
];

const MESSAGES = {
  PENDING: ['Commande reçue', 'Prévenez-nous sur WhatsApp pour convenir du paiement. Vos accès apparaîtront ici.'],
  PAID: ['Paiement reçu', 'Nous préparons vos accès. Ils apparaîtront ici, inutile de recharger la page.'],
  DELIVERED: ['Vos accès sont prêts', 'Ne partagez pas cette page : toute personne qui a le lien peut voir ces accès.'],
  CANCELLED: ['Commande annulée', 'Pour toute question, écrivez-nous sur WhatsApp avec la référence ci-dessous.'],
} as const;

export function OrderTracker({ token }: { token: string }) {
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [attempt, setAttempt] = useState(0);
  const waiting = !order || order.status === 'PENDING' || order.status === 'PAID';

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const next = await request<TrackedOrder>(`/orders/${encodeURIComponent(token)}`);
        if (active) {
          setOrder(next);
          setError(null);
        }
      } catch (e) {
        if (active) setError(e as ApiError);
      }
    };
    void load();
    if (!waiting) return;
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') void load();
    }, 15_000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [token, waiting, attempt]);

  if (!order) {
    const missing = error?.status === 404;
    return (
      <div className="mx-auto max-w-xl py-20 text-center" aria-live="polite">
        <h1 className="text-3xl font-bold">
          {missing ? 'Commande introuvable' : error ? 'Chargement impossible' : 'Chargement de la commande…'}
        </h1>
        <p className="mt-3 text-soft">
          {missing
            ? 'Vérifiez que le lien est complet, ou écrivez-nous sur WhatsApp.'
            : (error?.message ?? 'Si le serveur dormait, cela peut prendre une minute.')}
        </p>
        {error && !missing && (
          <button type="button" className="btn mt-6" onClick={() => setAttempt((n) => n + 1)}>
            Réessayer
          </button>
        )}
      </div>
    );
  }

  const [title, text] = order.expired
    ? ['Abonnement terminé', 'La période est écoulée. Vous pouvez reprendre un abonnement quand vous voulez.']
    : MESSAGES[order.status];
  const label = `${order.serviceName}, ${order.planName}`;
  const message =
    order.status === 'PENDING'
      ? `Bonjour PassPay, je viens de commander ${label} à ${formatPrice(order.priceCents)}. Référence : ${order.reference}. Comment payer ?`
      : `Bonjour PassPay, je vous écris au sujet de ma commande ${order.reference} (${label}).`;

  return (
    <div className="mx-auto max-w-2xl py-10 sm:py-14">
      <div aria-live="polite">
        <h1 className="text-4xl font-bold">{title}</h1>
        <p className="mt-3 text-lg text-soft">{text}</p>
      </div>

      {order.credentials && (
        <section className="panel mt-8 divide-y divide-line" aria-label="Vos accès">
          {FIELDS.map(([key, name]) => {
            const value = order.credentials?.[key];
            return value ? (
              <div key={key} className="flex items-center justify-between gap-4 p-4 sm:px-6">
                <div className="min-w-0">
                  <p className="text-[15px] text-soft">{name}</p>
                  <p className="break-all font-mono text-lg font-semibold">{value}</p>
                </div>
                <CopyButton value={value} />
              </div>
            ) : null;
          })}
          {order.credentials.instructions && (
            <p className="whitespace-pre-line p-4 sm:px-6">{order.credentials.instructions}</p>
          )}
        </section>
      )}

      <div className="mt-8 flex flex-wrap gap-3">
        {order.expired ? (
          <Link href="/" className="btn">
            Voir les abonnements
          </Link>
        ) : (
          <a
            href={whatsappLink(message)}
            target="_blank"
            rel="noopener noreferrer"
            className={order.status === 'PENDING' ? 'btn' : 'btn-quiet'}
          >
            {order.status === 'PENDING' ? 'Prévenir sur WhatsApp' : 'Demander de l’aide sur WhatsApp'}
          </a>
        )}
      </div>

      <dl className="panel mt-8 grid grid-cols-2 gap-x-6 gap-y-5 p-5 sm:p-6">
        {[
          ['Abonnement', order.serviceName],
          ['Formule', order.planName],
          ['Prix', formatPrice(order.priceCents)],
          order.expiresAt
            ? [order.expired ? 'Terminé le' : 'Valable jusqu’au', formatDay(order.expiresAt)]
            : ['Durée', formatDuration(order.durationDays)],
          ['Référence', order.reference],
          ['Commandé le', formatDay(order.createdAt)],
        ].map(([name, value]) => (
          <div key={name}>
            <dt className="text-[15px] text-soft">{name}</dt>
            <dd className="font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
