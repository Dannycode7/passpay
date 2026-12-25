'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Logo } from '@/components/logo';
import { setSession, useSession } from '@/lib/admin';
import { CatalogueAdmin } from './catalogue-admin';
import { Login } from './login';
import { OrdersAdmin } from './orders-admin';

const TABS = { orders: 'Commandes', catalogue: 'Catalogue' } as const;

export function AdminApp() {
  const session = useSession();
  const [tab, setTab] = useState<keyof typeof TABS>('orders');
  if (session === null) return null;
  if (!session) return <Login />;
  return (
    <div className="min-h-dvh">
      <header className="border-b border-line bg-card">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-1 px-4 py-2 sm:px-6">
          <Link href="/" aria-label="Voir le site">
            <Logo />
          </Link>
          <nav aria-label="Administration" className="order-last flex w-full gap-2 sm:order-none sm:w-auto">
            {(Object.keys(TABS) as (keyof typeof TABS)[]).map((key) => (
              <button
                key={key}
                type="button"
                aria-current={tab === key ? 'page' : undefined}
                onClick={() => setTab(key)}
                className="min-h-11 rounded-lg px-4 font-medium hover:bg-paper aria-[current=page]:bg-tint aria-[current=page]:text-brand-dark"
              >
                {TABS[key]}
              </button>
            ))}
          </nav>
          <button
            type="button"
            onClick={() => setSession(null)}
            className="ml-auto min-h-11 px-2 font-medium text-soft hover:text-ink"
          >
            Se déconnecter
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {tab === 'orders' ? <OrdersAdmin /> : <CatalogueAdmin />}
      </main>
    </div>
  );
}
