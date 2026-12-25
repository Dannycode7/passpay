'use client';

import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { type OrderCard, seller, useLasting, useSeller } from '@/lib/admin';
import { errorText } from '@/lib/api';
import { formatMoment } from '@/lib/format';
import type { OrderStatus } from '@/lib/types';
import { useDelayed } from '@/lib/use-delayed';
import { PageTitle } from './bits';
import { OrderRow } from './order-row';

type Page = { items: OrderCard[]; next: string | null };
const FILTERS: [OrderStatus | '', string][] = [
  ['', 'Toutes'],
  ['PENDING', 'À payer'],
  ['PAID', 'À livrer'],
  ['DELIVERED', 'Livrées'],
  ['CANCELLED', 'Annulées'],
];

export function Orders() {
  const asked = useSearchParams().get('q') ?? '';
  const [search, setSearch] = useState(asked);
  const [status, setStatus] = useState<OrderStatus | ''>('');
  const query = new URLSearchParams();
  const text = useDelayed(search.trim());
  if (status) query.set('status', status);
  if (text) query.set('q', text);
  const path = `/orders${query.size ? `?${query}` : ''}`;
  const { data, error } = useSeller<Page>(path);
  const shown = useLasting(data);

  return (
    <>
      <PageTitle>Commandes</PageTitle>
      <label className="block max-w-xl">
        <span className="field-label">Nom, numéro, référence ou transaction</span>
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="input border-ink text-ink"
        />
      </label>
      <div role="group" aria-label="Filtrer" className="filters">
        {FILTERS.map(([key, label]) => (
          <button
            key={key}
            type="button"
            aria-pressed={status === key}
            onClick={() => setStatus(key)}
          >
            {label}
          </button>
        ))}
      </div>
      {error && !data ? (
        <p className="mt-6 text-alert">{error}</p>
      ) : (
        shown && (
          <div aria-busy={!data} className={data ? '' : 'opacity-50'}>
            <List key={path} path={path} first={shown} />
          </div>
        )
      )}
    </>
  );
}

function List({ path, first }: { path: string; first: Page }) {
  const [more, setMore] = useState<Page | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const items = [...first.items, ...(more?.items ?? [])];
  const next = more ? more.next : first.next;

  if (!items.length) return <p className="mt-8 text-lg">Aucune commande ici.</p>;
  return (
    <>
      <ul className="rows mt-5">
        {items.map((order) => (
          <OrderRow
            key={order.id}
            order={order}
            detail={
              <>
                {order.reference}
                <span className="max-md:hidden">, {formatMoment(order.createdAt)}</span>
              </>
            }
          />
        ))}
      </ul>
      {error && <p className="mt-4 text-alert">{error}</p>}
      {next && (
        <button
          type="button"
          className="btn btn-line mt-6"
          disabled={busy}
          aria-busy={busy}
          onClick={async () => {
            setBusy(true);
            setError('');
            try {
              const page = await seller<Page>(
                `${path}${path.includes('?') ? '&' : '?'}before=${next}`,
              );
              setMore({ items: [...(more?.items ?? []), ...page.items], next: page.next });
            } catch (reason) {
              setError(errorText(reason));
            }
            setBusy(false);
          }}
        >
          Voir les plus anciennes
        </button>
      )}
    </>
  );
}
