'use client';

import { useCallback, useEffect, useState } from 'react';
import { adminRequest } from '@/lib/admin';
import { formatMoment, formatPrice } from '@/lib/format';
import { type AdminOrder, type OrderStatus, STATUS, type Stats } from '@/lib/types';
import { OrderPanel } from './order-panel';

const DAY = 86_400_000;
type Filter = OrderStatus | 'ALL' | 'EXPIRING';
const FILTERS: [Filter, string][] = [
  ['ALL', 'Toutes'],
  ['PENDING', 'En attente'],
  ['PAID', 'À livrer'],
  ['DELIVERED', 'Livrées'],
  ['EXPIRING', 'Bientôt finies'],
];
const TONES: Record<OrderStatus, string> = {
  PENDING: 'bg-warn-tint text-warn',
  PAID: 'bg-tint text-brand-dark',
  DELIVERED: 'bg-ok-tint text-ok',
  CANCELLED: 'bg-paper text-soft',
};

function endsSoon(order: AdminOrder, now: number) {
  const left = order.expiresAt ? new Date(order.expiresAt).getTime() - now : -1;
  return order.status === 'DELIVERED' && left > 0 && left <= 5 * DAY;
}

export function OrdersAdmin() {
  const [data, setData] = useState<{ orders: AdminOrder[]; stats: Stats; at: number } | null>(null);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<Filter>('ALL');
  // Le lien de l'alerte WhatsApp ouvre directement la bonne commande.
  const [openId, setOpenId] = useState<string | null>(() =>
    new URLSearchParams(window.location.search).get('commande'),
  );

  const load = useCallback(async () => {
    try {
      const [orders, stats] = await Promise.all([
        adminRequest<AdminOrder[]>('/orders'),
        adminRequest<Stats>('/stats'),
      ]);
      setData({ orders, stats, at: Date.now() });
      setError('');
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);

  useEffect(() => {
    const first = setTimeout(load);
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') void load();
    }, 20_000);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [load]);

  function open(id: string | null) {
    setOpenId(id);
    window.history.replaceState(null, '', id ? `/admin?commande=${id}` : '/admin');
  }

  if (openId) {
    return (
      <OrderPanel
        key={openId}
        id={openId}
        onClose={() => {
          open(null);
          void load();
        }}
      />
    );
  }
  if (!data) {
    return (
      <p aria-live="polite" className="py-16 text-center text-soft">
        {error || 'Chargement… Si le serveur dormait, cela peut prendre une minute.'}
      </p>
    );
  }

  const { orders, stats, at } = data;
  const shown = orders.filter((o) =>
    filter === 'ALL' ? true : filter === 'EXPIRING' ? endsSoon(o, at) : o.status === filter,
  );
  return (
    <>
      <h1 className="text-3xl font-bold">Commandes</h1>
      {error && (
        <p role="alert" className="mt-4 rounded-lg bg-bad-tint px-4 py-3 text-bad">
          {error}
        </p>
      )}
      {!stats.autoAlert && (
        <p className="mt-4 rounded-lg bg-warn-tint px-4 py-3 text-warn">
          L’alerte WhatsApp automatique n’est pas encore activée. Pour l’instant, vous êtes prévenu
          quand le client appuie sur « Prévenir sur WhatsApp ».
        </p>
      )}
      <dl className="panel mt-6 grid grid-cols-2 gap-5 p-5 md:grid-cols-4">
        {[
          ['En attente', stats.pending],
          ['À livrer', stats.paid],
          ['Bientôt finies', stats.expiring],
          ['Livré sur 30 jours', formatPrice(stats.revenue30dCents)],
        ].map(([label, value]) => (
          <div key={label}>
            <dt className="text-[15px] text-soft">{label}</dt>
            <dd className="text-2xl font-bold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filtrer les commandes">
        {FILTERS.map(([key, label]) => (
          <button
            key={key}
            type="button"
            aria-pressed={filter === key}
            onClick={() => setFilter(key)}
            className="min-h-11 rounded-lg border border-line bg-card px-4 font-medium hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white"
          >
            {label}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="panel mt-4 p-8 text-center text-soft">Aucune commande ici pour le moment.</p>
      ) : (
        <ul className="panel mt-4 divide-y divide-line">
          {shown.map((order) => (
            <li key={order.id}>
              <button
                type="button"
                onClick={() => open(order.id)}
                className="grid w-full gap-x-4 gap-y-1 p-4 text-left hover:bg-paper sm:grid-cols-[1fr_1fr_auto_7rem] sm:items-center sm:px-5"
              >
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{order.serviceName}</span>
                  <span className="block truncate text-[15px] text-soft">{order.planName}</span>
                </span>
                <span className="min-w-0">
                  <span className="block truncate">{order.customerName}</span>
                  <span className="block text-[15px] text-soft">
                    {order.reference}, {formatMoment(order.createdAt)}
                  </span>
                </span>
                <span className="font-semibold tabular-nums">{formatPrice(order.priceCents)}</span>
                <span className={`w-fit rounded-md px-2.5 py-1 text-sm font-semibold ${TONES[order.status]}`}>
                  {STATUS[order.status]}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
