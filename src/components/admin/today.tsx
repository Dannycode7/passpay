'use client';

import Link from 'next/link';
import { type ReactNode, useState } from 'react';
import {
  type OrderCard,
  seller,
  type SellerSettings,
  type Stats,
  type StockAccount,
  type Todo,
  useNow,
  useSeller,
} from '@/lib/admin';
import { errorText } from '@/lib/api';
import {
  DAY,
  daysLeft,
  formatPhone,
  formatPrice,
  formatShortDay,
  keepUnits,
  plural,
} from '@/lib/format';
import { endingSoon, resetLink } from '@/lib/messages';
import { usePush } from '@/lib/push';
import { PAYMENTS, TICKETS } from '@/lib/types';
import { CopyButton } from '../copy-button';
import { Arrow } from '../icons';
import { ago, Message, PageTitle, Thumb } from './bits';
import { OrderRow } from './order-row';
import { SalesChart } from './sales-chart';
import { useDesk } from './shell';

const Group = ({
  title,
  cards = false,
  children,
}: {
  title: string;
  cards?: boolean;
  children: ReactNode;
}) => (
  <section className="mb-12">
    <h2 className="mb-3 text-xl">{title}</h2>
    <ul
      className={
        cards
          ? 'grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(min(100%,21rem),1fr))]'
          : 'rows'
      }
    >
      {children}
    </ul>
  </section>
);

export function Today() {
  const { todo } = useDesk();
  const { data: stats } = useSeller<Stats>('/stats');
  const now = useNow();
  const count =
    todo.claimed.length + todo.paid.length + todo.tickets.length + todo.resets.length;
  const month = stats?.sales
    .filter(({ deliveredAt }) => now - new Date(deliveredAt).getTime() < 30 * DAY)
    .reduce((sum, { priceCents }) => sum + priceCents, 0);

  return (
    <>
      <PageTitle>{count ? `${plural(count, 'chose')} à faire` : 'Tout est à jour'}</PageTitle>
      <Opening />

      {todo.claimed.length > 0 && (
        <Group title="Paiements à vérifier" cards>
          {todo.claimed.map((order) => (
            <Task key={order.id} order={order} tone="pad-yellow" action="Vérifier">
              <span className="code text-[0.9375rem]">{order.paymentRef}</span>
              <span className="text-soft">
                {order.paymentMethod && PAYMENTS[order.paymentMethod]},{' '}
                {ago(order.paymentClaimedAt!, now)}
              </span>
            </Task>
          ))}
        </Group>
      )}
      {todo.tickets.length > 0 && (
        <Group title="Problèmes signalés" cards>
          {todo.tickets.map((ticket) => (
            <Task key={ticket.id} order={ticket.order} action="Répondre">
              <b className="text-stamp">{TICKETS[ticket.kind]}</b>
              {ticket.message && <span className="line-clamp-2">{ticket.message}</span>}
              <span className="text-soft">{ago(ticket.createdAt, now)}</span>
            </Task>
          ))}
        </Group>
      )}
      {todo.paid.length > 0 && (
        <Group title="Payées, à livrer" cards>
          {todo.paid.map((order) => (
            <Task key={order.id} order={order} tone="pad-pink" action="Livrer">
              {order.renewsId && <b>Renouvellement</b>}
              <span className="text-soft">Commandé {ago(order.createdAt, now)}</span>
            </Task>
          ))}
        </Group>
      )}
      {todo.resets.length > 0 && (
        <Group title="Mots de passe oubliés">
          {todo.resets.map((customer) => (
            <Reset key={customer.id} customer={customer} now={now} />
          ))}
        </Group>
      )}
      {todo.ending.length > 0 && (
        <Group title="Pass bientôt terminés">
          {todo.ending.map((order) => {
            const left = daysLeft(order.expiresAt!, now);
            return (
              <OrderRow
                key={order.id}
                order={order}
                detail={
                  left < 0
                    ? `Terminé le ${formatShortDay(order.expiresAt!)}`
                    : left
                      ? `Encore ${plural(left, 'jour')}, jusqu’au ${formatShortDay(order.expiresAt!)}`
                      : 'Se termine ce soir'
                }
                action={
                  <Message phone={order.customerPhone} text={endingSoon(order)} plain>
                    <span className="max-sm:sr-only">Rappeler</span>
                  </Message>
                }
              />
            );
          })}
        </Group>
      )}
      {todo.stock.length > 0 && (
        <Group title="Vos comptes à payer">
          {todo.stock.map((account) => (
            <li key={account.id} className="row">
              <p className="min-w-0 flex-1">
                <Link
                  href={`/admin/stock?compte=${account.id}`}
                  className="text-lg font-bold after:absolute after:inset-0"
                >
                  {account.label}
                </Link>
                <span className="block text-[0.9375rem] text-soft">
                  {account.serviceName}, à payer avant le {formatShortDay(account.renewsAt)}
                </span>
              </p>
              <Arrow />
            </li>
          ))}
        </Group>
      )}
      {todo.pending.length > 0 && (
        <Group title="En attente de paiement">
          {todo.pending.map((order) => (
            <OrderRow key={order.id} order={order} detail={`Commandé ${ago(order.createdAt, now)}`} />
          ))}
        </Group>
      )}

      {stats && (
        <section className="mt-4 border-t-[7px] border-(--rod) pt-6">
          {stats.sales.length > 0 ? (
            <div className="grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
              <p className="max-w-[30ch] text-2xl leading-snug font-medium tracking-[-0.015em]">
                <b>{formatPrice(month!)}</b> vendus ces 30 derniers jours.{' '}
                <b>{plural(stats.active, 'pass', 'pass')}</b> en cours et{' '}
                <b>{plural(stats.customers, 'client inscrit', 'clients inscrits')}</b>.
              </p>
              <SalesChart sales={stats.sales} now={now} />
            </div>
          ) : (
            <p className="max-w-[46ch] text-lg">
              Vos ventes de la semaine s’afficheront ici dès la première livraison. Les nouvelles
              commandes arrivent toutes seules sur cette page.
            </p>
          )}
        </section>
      )}
    </>
  );
}

function Task({
  order,
  tone = '',
  action,
  children,
}: {
  order: OrderCard;
  tone?: string;
  action: string;
  children: ReactNode;
}) {
  const { open } = useDesk();
  return (
    <li className="pad-host">
      <div className={`paper pad flex h-full flex-col ${tone}`}>
        <div className="flex items-start gap-3.5">
          <Thumb name={order.serviceName} look={order.service} />
          <p className="min-w-0 flex-1 leading-snug">
            <b className="block text-lg leading-tight">{order.customerName}</b>
            {order.serviceName}, {keepUnits(order.planName)}
          </p>
          <b className="text-lg whitespace-nowrap">{formatPrice(order.priceCents)}</b>
        </div>
        <p className="mt-3 mb-5 flex flex-col gap-0.5">{children}</p>
        <button
          type="button"
          className="btn mt-auto w-full"
          onClick={() => open(order.id)}
          aria-label={`${action} la commande de ${order.customerName}`}
        >
          {action}
        </button>
      </div>
    </li>
  );
}

export function Reset({
  customer,
  now,
}: {
  customer: Todo['resets'][number];
  now?: number;
}) {
  const [link, setLink] = useState<{ token: string; hours: number } | null>(null);
  const [error, setError] = useState('');
  return (
    <li className="row flex-wrap">
      <p className="min-w-0 flex-1 basis-56">
        <b className="block text-lg leading-snug">{customer.name}</b>
        <span className="text-[0.9375rem] text-soft">
          {error ||
            `${formatPhone(customer.phone)}${now ? `, ${ago(customer.resetRequestedAt, now)}` : ''}`}
        </span>
      </p>
      {link ? (
        <div className="flex items-center gap-1">
          <Message phone={customer.phone} text={resetLink(customer.name, link.token, link.hours)}>
            Envoyer le lien
          </Message>
          <CopyButton
            value={`${location.origin}/nouveau-mot-de-passe/${link.token}`}
            label="le lien"
          />
        </div>
      ) : (
        <button
          type="button"
          className="btn btn-line"
          onClick={async () => {
            try {
              setLink(await seller(`/customers/${customer.id}/reset-link`, 'POST', {}));
            } catch (reason) {
              setError(errorText(reason));
            }
          }}
        >
          Créer son lien
        </button>
      )}
    </li>
  );
}

/** Les réglages qui manquent pour vendre, tant qu'ils manquent. */
function Opening() {
  const { data: settings } = useSeller<SellerSettings>('/settings');
  const { data: stock } = useSeller<StockAccount[]>('/stock');
  const push = usePush('/admin/push');
  if (!settings || !stock) return null;
  const missing: [string, string, string][] = [];
  if (!settings.payments.length) {
    missing.push([
      '/admin/boutique#paiement',
      'Indiquer vos numéros Mobile Money',
      'Sans eux, chaque client doit vous écrire pour savoir où payer.',
    ]);
  }
  if (!settings.whatsappAlerts) {
    missing.push([
      '/admin/boutique#alertes',
      'Recevoir les commandes sur WhatsApp',
      'Un message à chaque commande, paiement ou problème.',
    ]);
  }
  if (push === 'ask' || push === 'install') {
    missing.push([
      '/admin/boutique#alertes',
      'Activer les notifications sur cet appareil',
      'Elles arrivent même quand le site est fermé.',
    ]);
  }
  if (!stock.length) {
    missing.push([
      '/admin/stock',
      'Ranger vos comptes dans le stock',
      'Vous livrez alors un profil en un geste, sans rien retaper.',
    ]);
  }
  if (!missing.length) return null;
  return (
    <section className="mb-12">
      <h2 className="mb-3 text-xl">Pour bien démarrer</h2>
      <ul className="rows">
        {missing.map(([href, title, why]) => (
          <li key={title} className="row">
            <span className="size-6 flex-none rounded-[3px] border-[2.5px] border-ink" aria-hidden />
            <p className="min-w-0 flex-1">
              <Link href={href} className="text-lg leading-snug font-bold after:absolute after:inset-0">
                {title}
              </Link>
              <span className="block text-[0.9375rem] text-soft">{why}</span>
            </p>
            <Arrow />
          </li>
        ))}
      </ul>
    </section>
  );
}

