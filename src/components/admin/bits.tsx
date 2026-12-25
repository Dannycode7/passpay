'use client';

import type { ReactNode } from 'react';
import { drawMotif, motifOf } from '@/lib/art';
import type { OrderCard, SellerOrder } from '@/lib/admin';
import { whatsappLink } from '@/lib/api';
import { countdown, daysLeft, plural } from '@/lib/format';
import type { Look } from '@/lib/types';
import { WhatsApp } from '../icons';
import { inkStyle } from '../pass';

/** Un pass en tout petit, pour reconnaître le service d'un coup d'œil. */
export const Thumb = ({ name, look }: { name: string; look: Look | null }) => (
  <span className="thumb" style={inkStyle(look?.color ?? '#2a2fb8')} aria-hidden>
    <svg
      viewBox="0 0 300 250"
      preserveAspectRatio="xMidYMid slice"
      dangerouslySetInnerHTML={{
        __html: drawMotif(motifOf(look?.motif ?? '', look?.category ?? 'OTHER', name)),
      }}
    />
  </span>
);

export function stateOf(order: OrderCard | SellerOrder): { text: string; urgent?: boolean } {
  const claimed = 'payment' in order ? !!order.payment : !!order.paymentClaimedAt;
  switch (order.status) {
    case 'PENDING':
      return claimed ? { text: 'À vérifier', urgent: true } : { text: 'À payer' };
    case 'PAID':
      return { text: 'À livrer', urgent: true };
    case 'CANCELLED':
      return { text: 'Annulée' };
    default: {
      const left = order.expiresAt ? daysLeft(order.expiresAt) : -1;
      return { text: left < 0 ? 'Terminée' : countdown(left) };
    }
  }
}

export const Badge = ({ urgent, children }: { urgent?: boolean; children: ReactNode }) => (
  <span
    className={`inline-block rounded-[3px] px-2 py-0.5 text-[0.875rem] leading-snug font-semibold whitespace-nowrap ${
      urgent ? 'bg-[#c8161f] text-white' : 'bg-ink/10'
    }`}
  >
    {children}
  </span>
);

export const Message = ({
  phone,
  text,
  children,
  plain = false,
}: {
  phone: string;
  text: string;
  children: ReactNode;
  plain?: boolean;
}) => (
  <a
    href={whatsappLink(phone, text)}
    target="_blank"
    rel="noreferrer"
    className={plain ? 'link tap gap-2' : 'btn btn-line'}
  >
    <WhatsApp /> {children}
  </a>
);

/** « il y a 12 min », puis le jour et l'heure. */
export function ago(date: string, now: number) {
  const minutes = Math.max(0, Math.round((now - new Date(date).getTime()) / 60_000));
  if (minutes < 1) return 'à l’instant';
  if (minutes < 60) return `il y a ${minutes}\u00a0min`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `il y a ${hours}\u00a0h`;
  return `il y a ${plural(Math.round(hours / 24), 'jour')}`;
}

export const PageTitle = ({ children, aside }: { children: ReactNode; aside?: ReactNode }) => (
  <div className="mb-7 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 lg:mb-10">
    <h1 className="display text-[min(clamp(1.9rem,1.3rem+2.4vw,3.25rem),13vw)]">{children}</h1>
    {aside}
  </div>
);
