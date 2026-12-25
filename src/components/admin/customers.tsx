'use client';

import Link from 'next/link';
import { useState } from 'react';
import { type Customer, useLasting, useSeller } from '@/lib/admin';
import { formatPhone, formatPrice, formatShortDay, plural } from '@/lib/format';
import { useDelayed } from '@/lib/use-delayed';
import { Message, PageTitle } from './bits';
import { Reset } from './today';

export function Customers() {
  const [search, setSearch] = useState('');
  const [resetting, setResetting] = useState('');
  const text = useDelayed(search.trim());
  const { data: found, error } = useSeller<Customer[]>(
    `/customers${text ? `?q=${encodeURIComponent(text)}` : ''}`,
  );
  const data = useLasting(found);

  return (
    <>
      <PageTitle>Clients inscrits</PageTitle>
      <label className="block max-w-xl">
        <span className="field-label">Chercher un nom ou un numéro</span>
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="input border-ink text-ink"
        />
      </label>
      {error && !data && <p className="mt-6 text-alert">{error}</p>}
      {data && !data.length && (
        <p className="mt-8 max-w-[52ch] text-lg">
          {text
            ? 'Personne à ce nom.'
            : 'Aucun compte pour l’instant. Les clients qui commandent sans compte sont dans « Commandes ».'}
        </p>
      )}
      {!!data?.length && (
        <ul className="rows mt-6">
          {data.map((customer) =>
            resetting === customer.id ? (
              <Reset
                key={customer.id}
                customer={{ ...customer, resetRequestedAt: customer.createdAt }}
              />
            ) : (
              <li key={customer.id} className="row flex-wrap">
                <p className="min-w-0 flex-1 basis-60">
                  <b className="block truncate text-lg leading-snug">{customer.name}</b>
                  <span className="text-[0.9375rem] text-soft">
                    {formatPhone(customer.phone)}, inscrit le {formatShortDay(customer.createdAt)}
                  </span>
                </p>
                <p className="flex-1 basis-52 text-[0.9375rem]">
                  {customer.active
                    ? `${plural(customer.active, 'pass', 'pass')} en cours`
                    : 'Aucun pass en cours'}
                  <span className="block text-soft">
                    {customer.orders
                      ? `${formatPrice(customer.spentCents)} en ${plural(customer.orders, 'commande')}`
                      : 'Rien commandé'}
                  </span>
                </p>
                <div className="flex flex-wrap items-center gap-x-5">
                  <Link href={`/admin/commandes?q=${customer.phone}`} className="link tap">
                    Commandes
                  </Link>
                  <button
                    type="button"
                    className="link tap"
                    onClick={() => setResetting(customer.id)}
                  >
                    Mot de passe
                  </button>
                  <Message phone={customer.phone} text={`Bonjour ${customer.name}, `} plain>
                    Écrire
                  </Message>
                </div>
              </li>
            ),
          )}
        </ul>
      )}
    </>
  );
}
