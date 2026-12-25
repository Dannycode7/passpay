'use client';

import type { ReactNode } from 'react';
import type { OrderCard } from '@/lib/admin';
import { formatPrice, keepUnits } from '@/lib/format';
import { Badge, stateOf, Thumb } from './bits';
import { useDesk } from './shell';

/** Une commande sur une ligne ; toute la ligne ouvre la fiche. */
export function OrderRow({
  order,
  detail,
  action,
}: {
  order: OrderCard;
  detail: ReactNode;
  action?: ReactNode;
}) {
  const { open } = useDesk();
  const { text, urgent } = stateOf(order);
  return (
    <li className="row">
      <Thumb name={order.serviceName} look={order.service} />
      <div className="min-w-0 flex-1 md:grid md:grid-cols-2 md:items-center md:gap-6">
        <p className="min-w-0">
          <button
            type="button"
            onClick={() => open(order.id)}
            className="block max-w-full truncate text-left text-lg leading-snug font-bold after:absolute after:inset-0"
          >
            {order.customerName}
          </button>
          <span className="block truncate text-[0.9375rem] text-soft">
            {order.serviceName}, {keepUnits(order.planName)}
          </span>
        </p>
        <p className="text-[0.9375rem] text-soft">{detail}</p>
      </div>
      {action ? (
        <div className="relative flex-none">{action}</div>
      ) : (
        <p className="flex flex-none flex-col items-end gap-1 md:flex-row-reverse md:items-center md:gap-5">
          <b className="whitespace-nowrap md:min-w-20 md:text-right">{formatPrice(order.priceCents)}</b>
          <Badge urgent={urgent}>{text}</Badge>
        </p>
      )}
    </li>
  );
}
