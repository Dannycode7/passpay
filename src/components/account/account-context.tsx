'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  createContext,
  type ReactNode,
  use,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { api, ApiError } from '@/lib/api';
import { formatDay, formatPhone } from '@/lib/format';
import { setProfile } from '@/lib/profile';
import type { Account, Order } from '@/lib/types';
import { Fitted } from '../pass';
import { Printer } from '../printer';
import { Guest } from './guest';

type Value = {
  account: Account;
  setAccount: (account: Account) => void;
  updateOrder: (order: Order) => void;
};
const Context = createContext<Value | null>(null);

export function useAccount() {
  const value = use(Context);
  if (!value) throw new Error('Compte non chargé');
  return value;
}

const TABS = [
  ['/compte', 'Mes pass'],
  ['/compte/commandes', 'Commandes'],
  ['/compte/reglages', 'Réglages'],
] as const;

/** Charge le compte une seule fois pour ses trois pages. */
export function AccountShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const [account, setAccount] = useState<Account | null>(null);
  const [state, setState] = useState<'loading' | 'guest' | 'failed'>('loading');

  const load = useCallback(async () => {
    try {
      const loaded = await api<Account>('/account');
      setProfile(loaded);
      setAccount(loaded);
    } catch (reason) {
      if (reason instanceof ApiError && reason.status === 401) {
        setProfile(null);
        setAccount(null);
        setState('guest');
      } else setState('failed');
    }
  }, []);

  useEffect(() => {
    void (async () => load())();
    const refresh = () => {
      if (document.visibilityState === 'visible') void load();
    };
    document.addEventListener('visibilitychange', refresh);
    return () => document.removeEventListener('visibilitychange', refresh);
  }, [load]);

  const value = useMemo(
    () =>
      account && {
        account,
        setAccount: (next: Account) => {
          setProfile(next);
          setAccount(next);
        },
        updateOrder: (order: Order) =>
          setAccount((current) =>
            current && {
              ...current,
              orders: current.orders.map((old) => (old.token === order.token ? order : old)),
            },
          ),
      },
    [account],
  );

  if (!value) {
    if (state === 'guest') return <Guest />;
    return (
      <div className="wrap max-w-xl flex-1 pt-10 pb-24">
        <h1 className="sr-only">Mes pass</h1>
        <Printer title="On sort vos pass" />
        {state === 'failed' && (
          <button
            type="button"
            className="btn mt-6"
            onClick={() => {
              setState('loading');
              void load();
            }}
          >
            Réessayer
          </button>
        )}
      </div>
    );
  }

  return (
    <Context value={value}>
      <div className="wrap pt-4 md:pt-8">
        <div className="[container-type:inline-size]">
          <Fitted
            as="p"
            text={value.account.name}
            size={13}
            max={9}
            className="pb-[0.14em] leading-none font-bold tracking-[-0.03em] max-sm:hidden"
          />
          <Fitted
            as="p"
            text={value.account.name}
            size={15}
            max={19}
            className="pb-[0.14em] leading-none font-bold tracking-[-0.03em] sm:hidden"
          />
        </div>
        <p className="mt-1 mb-7 text-soft">
          {formatPhone(value.account.phone)}, client depuis le {formatDay(value.account.createdAt)}
        </p>
        <nav aria-label="Mon compte" className="tabs">
          {TABS.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              className="tab"
              aria-current={path === href ? 'page' : undefined}
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="flex-1 bg-sheet pt-[clamp(1.75rem,4vw,3.5rem)] pb-[clamp(4rem,9vw,8rem)] [--soft:var(--sheet-soft)]">
        <div className="wrap">{children}</div>
      </div>
    </Context>
  );
}
