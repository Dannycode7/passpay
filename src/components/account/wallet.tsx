'use client';

import Link from 'next/link';
import { type ReactNode, useState, useSyncExternalStore } from 'react';
import { daysLeft, formatPrice, keepUnits, plural } from '@/lib/format';
import type { Order, Service } from '@/lib/types';
import { AccessSheet } from '../order/access-sheet';
import { PassStrip } from '../pass-strip';
import { useAccount } from './account-context';

const WIDE = '(min-width: 62rem)';
const useWide = () =>
  useSyncExternalStore(
    (listener) => {
      const query = matchMedia(WIDE);
      query.addEventListener('change', listener);
      return () => query.removeEventListener('change', listener);
    },
    () => matchMedia(WIDE).matches,
    () => false,
  );

const isActive = (order: Order) => order.status === 'DELIVERED' && !order.expired;
const isWaiting = (order: Order) => order.status === 'PENDING' || order.status === 'PAID';
/** Un pass prolongé laisse sa place au nouveau. */
const isCurrent = (order: Order) => order.renewal?.status !== 'DELIVERED';

function badge(order: Order): { text: string; urgent?: boolean } {
  if (order.status === 'PAID') return { text: 'Bientôt prêt' };
  if (order.status === 'PENDING') {
    return order.payment ? { text: 'En vérification' } : { text: 'À payer', urgent: true };
  }
  if (order.expired || !order.expiresAt) return { text: 'Terminé' };
  const left = daysLeft(order.expiresAt);
  return { text: plural(left, 'jour'), urgent: left <= 3 };
}

/** La poche : les pass empilés, le choisi ouvert dessous ou à côté. */
export function Wallet({ services }: { services: Service[] }) {
  const { account, updateOrder } = useAccount();
  const wide = useWide();
  const current = account.orders.filter(isCurrent);
  const groups: [string, Order[]][] = [
    ['À suivre', current.filter(isWaiting)],
    ['En cours', current.filter(isActive)],
    ['Terminés', current.filter((order) => order.status === 'DELIVERED' && order.expired)],
  ];
  const shown = groups.filter(([, orders]) => orders.length);
  const first = current.find(isActive) ?? shown[0]?.[1][0];
  const [picked, setPicked] = useState<string | null | undefined>();
  // Sur grand écran, un pass est toujours ouvert.
  const openToken = picked === undefined || (wide && picked === null) ? first?.token : picked;
  const open = current.find(({ token }) => token === openToken);

  if (!shown.length) return <EmptyPocket />;

  const detail = (order: Order): ReactNode =>
    isWaiting(order) ? (
      <div className="paper pad pad-yellow">
        <h2 className="pad-title">{badge(order).text}</h2>
        <p className="mt-3">
          {keepUnits(order.planName)}, {formatPrice(order.priceCents)}. Référence {order.reference}.
        </p>
        <Link href={`/commande/${order.token}`} className="btn mt-5">
          {order.status === 'PENDING' && !order.payment ? 'Payer' : 'Suivre la commande'}
        </Link>
      </div>
    ) : (
      <>
        <AccessSheet
          key={order.token}
          order={order}
          services={services}
          onChange={updateOrder}
          notifyPath="/account/push"
          title={wide ? order.serviceName : undefined}
        />
        <p className="mt-3 text-[0.9375rem] text-soft">
          {keepUnits(order.planName)}.{' '}
          <Link href={`/commande/${order.token}`} className="link tap">
            Commande {order.reference}
          </Link>
        </p>
      </>
    );

  return (
    <div className="grid items-start gap-x-[clamp(2rem,5vw,5rem)] lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]">
      <h1 className="sr-only">Mes pass</h1>
      <div>
        {shown.map(([title, orders]) => (
          <section key={title} className="mb-9">
            <h2 className="mb-3 text-lg">{title}</h2>
            <ul>
              {orders.map((order, i) => {
                const isOpen = order.token === open?.token;
                const { text, urgent } = badge(order);
                return (
                  <li key={order.token} className={`relative ${i ? '-mt-4' : ''}`}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setPicked(isOpen && !wide ? null : order.token)}
                      className={`block w-full transition-[translate] duration-200 lg:hover:translate-x-1.5 ${isOpen ? 'lg:translate-x-3' : ''}`}
                    >
                      <PassStrip
                        name={order.serviceName}
                        look={order.service}
                        aside={
                          <span className={urgent ? '-mx-[0.6rem] -my-[0.2rem] block rounded-[3px] bg-[#c8161f] px-[0.6rem] py-[0.2rem] text-white' : ''}>
                            {text}
                          </span>
                        }
                      />
                    </button>
                    {!wide && isOpen && (
                      <div className="pad-host relative -mt-4 mb-8">{detail(order)}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
        <Link href="/#abonnements" className="link tap">
          Prendre un autre pass
        </Link>
      </div>
      {wide && open && <div className="pad-host sticky top-6">{detail(open)}</div>}
    </div>
  );
}

const EmptyPocket = () => (
  <div className="grid items-center gap-x-16 gap-y-10 md:grid-cols-2">
    <div>
      <h1 className="display title">Votre poche est vide</h1>
      <p className="lead mt-5">
        Vos pass s’y rangeront dès la première commande, avec leurs accès et leurs jours restants.
      </p>
      <Link href="/#abonnements" className="btn mt-7">
        Choisir un pass
      </Link>
    </div>
    <div aria-hidden className="mx-auto w-[min(100%,24rem)] px-5 pt-6">
      <div className="pocket">
        <span className="pocket-tag">PassPay</span>
      </div>
    </div>
  </div>
);
