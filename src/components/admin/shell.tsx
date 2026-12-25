'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { createContext, type ReactNode, use, useMemo, useState } from 'react';
import { refreshSeller, setSellerSession, type Todo, useSeller, useSellerSession } from '@/lib/admin';
import { api } from '@/lib/api';
import { useForm } from '@/lib/use-form';
import { PasswordField } from '../account/password-field';
import { FormNote } from '../form-note';
import { Logo } from '../logo';
import { Printer } from '../printer';
import { Drawer, openPanel, usePanel } from './drawer';
import { OrderSheet } from './order-sheet';

const icon = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.4,
  'aria-hidden': true,
  viewBox: '0 0 24 24',
  width: 24,
  height: 24,
} as const;
const TABS = [
  ['/admin', 'À faire', 'M3 6l2 2 3-4M3 13l2 2 3-4M3 20l2 2 3-4M12 6h9M12 13h9M12 20h9'],
  ['/admin/commandes', 'Commandes', 'M5 2.500h14V21l-3.500-2-3.500 2-3.500-2L5 21zM9 8h6M9 12.500h6'],
  ['/admin/stock', 'Stock', 'M8 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM10 7h4M2.500 6v12M21.500 6v12'],
  ['/admin/clients', 'Clients', 'M12 12a4.500 4.500 0 1 0 0-9 4.500 4.500 0 0 0 0 9zM3.500 21.500c0-4 3.500-6.500 8.500-6.500s8.500 2.500 8.500 6.500'],
  ['/admin/boutique', 'Boutique', 'M3 9.500L5 3h14l2 6.500M4.500 12v9h15v-9M3 9.500a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0'],
] as const;

const Desk = createContext<{ todo: Todo; open: (id: string) => void } | null>(null);

/** Ce qui attend le vendeur, et de quoi ouvrir une commande. */
export function useDesk() {
  const desk = use(Desk);
  if (!desk) throw new Error('Espace vendeur fermé');
  return desk;
}

export async function leaveSeller() {
  await api('/deconnexion-vendeur', 'POST', {}).catch(() => null);
  setSellerSession('out');
}

export function AdminShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const session = useSellerSession();
  const { data: todo, error, reload } = useSeller<Todo>('/todo', 30_000);
  const order = usePanel('commande');
  const desk = useMemo(
    () => todo && { todo, open: (id: string) => openPanel('commande', id) },
    [todo],
  );

  if (session === 'out') return <Login />;
  if (!desk) {
    return (
      <main className="wrap max-w-xl flex-1 pt-10 pb-24">
        <h1 className="sr-only">Espace vendeur</h1>
        <Printer title="On ouvre la caisse" />
        {error && (
          <button type="button" className="btn mt-6" onClick={() => void reload()}>
            Réessayer
          </button>
        )}
      </main>
    );
  }

  const { claimed, paid, tickets, resets } = desk.todo;
  const urgent = claimed.length + paid.length + tickets.length + resets.length;
  return (
    <Desk value={desk}>
      <div className="desk">
        <header className="desk-rail">
          <Logo href="/admin" />
          <nav aria-label="Espace vendeur" className="desk-tabs">
            {TABS.map(([href, label, d]) => (
              <Link
                key={href}
                href={href}
                className="desk-tab"
                aria-current={path === href ? 'page' : undefined}
              >
                <svg {...icon}>
                  <path d={d} />
                </svg>
                <span>{label}</span>
                {href === '/admin' && urgent > 0 && (
                  <b className="desk-count">
                    {urgent}
                    <span className="sr-only"> à traiter</span>
                  </b>
                )}
              </Link>
            ))}
          </nav>
          <Link href="/" className="link tap max-lg:ml-auto lg:mt-auto">
            Voir le site
          </Link>
        </header>
        <main className="desk-main">{children}</main>
      </div>
      <Drawer open={!!order.value} onClose={order.close} label="Commande">
        {order.value && <OrderSheet key={order.value} id={order.value} />}
      </Drawer>
    </Desk>
  );
}

function Login() {
  const [entering, setEntering] = useState(false);
  const { busy, error, submit } = useForm(async (form) => {
    await api('/auth/login', 'POST', {
      email: form.get('email'),
      password: form.get('password'),
    });
    setEntering(true);
    setSellerSession('in');
    refreshSeller();
  });
  return (
    <main className="wrap grid flex-1 content-center py-12">
      <div className="pad-host mx-auto w-full max-w-lg">
        <Logo />
        <h1 className="display title mt-6 mb-7">Derrière le comptoir</h1>
        <form onSubmit={submit} className="paper pad">
          <h2 className="pad-title">Espace vendeur</h2>
          <fieldset disabled={busy || entering} className="mt-5 grid gap-5">
            <label className="field">
              <span className="field-label">E-mail</span>
              <input
                name="email"
                type="email"
                autoComplete="username"
                required
                className="input"
              />
            </label>
            <PasswordField name="password" label="Mot de passe" />
          </fieldset>
          <FormNote error={error} />
          <button className="btn mt-6 w-full sm:w-auto" disabled={busy} aria-busy={busy}>
            {busy ? 'Un instant' : 'Entrer'}
          </button>
        </form>
      </div>
    </main>
  );
}
