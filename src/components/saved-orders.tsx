'use client';

import Link from 'next/link';
import { formatDay } from '@/lib/format';
import { useSavedOrders } from '@/lib/saved-orders';

export function SavedOrders() {
  const orders = useSavedOrders();
  if (!orders) return null;
  if (!orders.length) {
    return (
      <div className="panel mt-8 p-8 text-center">
        <p>Aucune commande sur cet appareil.</p>
        <Link href="/" className="btn mt-5">
          Voir les abonnements
        </Link>
      </div>
    );
  }
  return (
    <ul className="panel mt-8 divide-y divide-line">
      {orders.map((order) => (
        <li key={order.token}>
          <Link
            href={`/commande/${order.token}`}
            className="flex items-center justify-between gap-4 p-5 hover:text-brand"
          >
            <span>
              <span className="block font-semibold">{order.title}</span>
              <span className="text-[15px] text-soft">
                {order.reference}, le {formatDay(order.createdAt)}
              </span>
            </span>
            <span className="font-semibold text-brand">Ouvrir</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
