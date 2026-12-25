'use client';

import { useSyncExternalStore } from 'react';

export type SavedOrder = {
  token: string;
  reference: string;
  title: string;
  createdAt: string;
};

const KEY = 'passpay-commandes';
const EMPTY: SavedOrder[] = [];
let raw: string | null = null;
let cached = EMPTY;

function read(): SavedOrder[] {
  try {
    const value = localStorage.getItem(KEY);
    if (value !== raw) {
      raw = value;
      const parsed: unknown = JSON.parse(value ?? '[]');
      cached = Array.isArray(parsed) ? parsed : EMPTY;
    }
    return cached;
  } catch {
    return EMPTY;
  }
}

export function saveOrder(order: SavedOrder) {
  try {
    const others = read().filter((o) => o.token !== order.token);
    localStorage.setItem(KEY, JSON.stringify([order, ...others].slice(0, 30)));
    window.dispatchEvent(new Event('storage'));
  } catch {
    // Navigation privée : le lien de la page de suivi suffit.
  }
}

const subscribe = (listener: () => void) => {
  window.addEventListener('storage', listener);
  return () => window.removeEventListener('storage', listener);
};

/** `null` tant que la page n'est pas prête dans le navigateur. */
export const useSavedOrders = () =>
  useSyncExternalStore<SavedOrder[] | null>(subscribe, read, () => null);
