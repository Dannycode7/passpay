'use client';

import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { api, ApiError, errorText } from './api';
import type {
  Category,
  Credentials,
  Look,
  Order,
  OrderStatus,
  PaymentAccount,
  PaymentMethod,
  Plan,
  TicketKind,
} from './types';

// --- Ce que l'API montre au vendeur ---

export type OrderCard = {
  id: string;
  reference: string;
  token: string;
  status: OrderStatus;
  serviceName: string;
  planName: string;
  priceCents: number;
  customerName: string;
  customerPhone: string;
  customerId: string | null;
  renewsId: string | null;
  createdAt: string;
  expiresAt: string | null;
  paymentClaimedAt: string | null;
  paymentMethod: PaymentMethod | null;
  paymentRef: string | null;
  service: Look | null;
};

export type SellerOrder = Order & {
  id: string;
  customerId: string | null;
  privateNote: string | null;
  notifiedAt: string | null;
  slotId: string | null;
  renewed: boolean;
  previous: {
    id: string;
    reference: string;
    expiresAt: string | null;
    slotId: string | null;
    credentials: Credentials | null;
  } | null;
};

export type Todo = {
  claimed: OrderCard[];
  paid: OrderCard[];
  pending: OrderCard[];
  ending: OrderCard[];
  tickets: {
    id: string;
    kind: TicketKind;
    message: string | null;
    createdAt: string;
    order: OrderCard;
  }[];
  resets: { id: string; name: string; phone: string; resetRequestedAt: string }[];
  stock: { id: string; label: string; renewsAt: string; serviceName: string }[];
};

export type Sale = { deliveredAt: string; priceCents: number; serviceName: string };
export type Stats = { active: number; customers: number; sales: Sale[] };

export type Slot = {
  id: string;
  profile: string;
  hasPin: boolean;
  pin?: string;
  /** Ancien client qui connaît encore le code PIN. */
  staleOf: string | null;
  holder: {
    id: string;
    reference: string;
    token: string;
    customerName: string;
    customerPhone: string;
    expiresAt: string;
  } | null;
};
export type StockAccount = {
  id: string;
  label: string;
  renewsAt: string | null;
  service: Look & { id: string; name: string };
  slots: Slot[];
};
export type StockDetail = StockAccount & Credentials;

export type Customer = {
  id: string;
  name: string;
  phone: string;
  createdAt: string;
  resetRequestedAt: string | null;
  orders: number;
  active: number;
  spentCents: number;
};

export type SellerPlan = Omit<Plan, 'id'> & { id?: string; isActive: boolean };
export type SellerService = Look & {
  id: string;
  name: string;
  description: string;
  category: Category;
  isActive: boolean;
  plans: SellerPlan[];
};

export type SellerSettings = {
  whatsapp: string;
  cdfRate: number | null;
  notice: string;
  payments: PaymentAccount[];
  whatsappAlerts: boolean;
};

// --- Session et données, partagées entre les pages de l'espace vendeur ---

const CHANGE = 'pp-vendeur';
const REFRESH = 'pp-vendeur-frais';
const cache = new Map<string, unknown>();
let session: 'unknown' | 'in' | 'out' = 'unknown';

const emit = () => window.dispatchEvent(new Event(CHANGE));
const subscribe = (listener: () => void) => {
  window.addEventListener(CHANGE, listener);
  return () => window.removeEventListener(CHANGE, listener);
};

export const useSellerSession = () =>
  useSyncExternalStore(
    subscribe,
    () => session,
    () => 'unknown' as const,
  );

export function setSellerSession(next: 'in' | 'out') {
  if (next === 'out') cache.clear();
  session = next;
  emit();
}

export async function seller<T>(
  path: string,
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE',
  data?: unknown,
) {
  try {
    const result = await api<T>(`/admin${path}`, method, data);
    if (session !== 'in') setSellerSession('in');
    return result;
  } catch (reason) {
    if (reason instanceof ApiError && reason.status === 401) setSellerSession('out');
    throw reason;
  }
}

/** Garde en mémoire la dernière réponse : revenir sur un onglet est immédiat. */
export function useSeller<T>(path: string | null, every?: number) {
  const data = useSyncExternalStore(
    subscribe,
    () => (path ? cache.get(path) : undefined),
    () => undefined,
  ) as T | undefined;
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!path) return;
    try {
      cache.set(path, await seller<T>(path));
      setError('');
      emit();
    } catch (reason) {
      setError(errorText(reason));
    }
  }, [path]);

  useEffect(() => {
    void (async () => load())();
    const refresh = () => {
      if (document.visibilityState === 'visible') void load();
    };
    const timer = every ? setInterval(refresh, every) : undefined;
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener(REFRESH, refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener(REFRESH, refresh);
    };
  }, [load, every]);

  return { data, error, reload: load };
}

/** Pendant une recherche, la réponse précédente reste affichée. */
export function useLasting<T>(value: T | undefined) {
  const [last, setLast] = useState(value);
  if (value !== undefined && value !== last) setLast(value);
  return value ?? last;
}

/** Après une action, tout ce qui est à l'écran se remet à jour. */
export const refreshSeller = () => window.dispatchEvent(new Event(REFRESH));
export function putSeller(path: string, value: unknown) {
  cache.set(path, value);
  emit();
}

/** L'heure, remise à jour chaque demi-minute, pour les durées affichées. */
export function useNow() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);
  return now;
}
