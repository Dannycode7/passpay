'use client';

import Link from 'next/link';
import { formatDay, formatPrice, keepUnits } from '@/lib/format';
import type { Order } from '@/lib/types';
import { useAccount } from './account-context';

const stateOf = (order: Order) =>
  order.status === 'CANCELLED'
    ? 'Annulée'
    : order.status === 'DELIVERED'
      ? 'Livrée'
      : order.status === 'PAID'
        ? 'Payée'
        : order.payment
          ? 'Paiement déclaré'
          : 'À payer';

/** Toutes les commandes : un tableau, qui se plie en fiches sur téléphone. */
export function History() {
  const { orders } = useAccount().account;
  if (!orders.length) {
    return (
      <>
        <h1 className="display title">Aucune commande</h1>
        <Link href="/#abonnements" className="btn mt-7">
          Voir les abonnements
        </Link>
      </>
    );
  }
  return (
    <>
      <h1 className="sr-only">Mes commandes</h1>
      <table className="ledger">
        <thead>
          <tr>
            <th scope="col">Date</th>
            <th scope="col">Pass</th>
            <th scope="col">Référence</th>
            <th scope="col">État</th>
            <th scope="col" className="text-right">
              Prix
            </th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.token} className="relative">
              <td data-label="Date">{formatDay(order.createdAt)}</td>
              <td className="ledger-main">
                <Link
                  href={`/commande/${order.token}`}
                  className="font-bold after:absolute after:inset-0 hover:underline"
                >
                  {order.serviceName}
                </Link>
                <span className="block text-[0.9375rem] text-soft">{keepUnits(order.planName)}</span>
              </td>
              <td data-label="Référence">{order.reference}</td>
              <td data-label="État">{stateOf(order)}</td>
              <td data-label="Prix" className="text-right font-bold whitespace-nowrap">
                {formatPrice(order.priceCents)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
