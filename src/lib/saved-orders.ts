'use client';

import { useSyncExternalStore } from 'react';

/** Liens privés gardés par l'appareil : ils suffisent à retrouver une commande. */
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

export function savedOrders(): SavedOrder[] {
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

function write(orders: SavedOrder[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(orders.slice(0, 30)));
    window.dispatchEvent(new Event('storage'));
  } catch {
    // Navigation privée : le lien de la page suffit.
  }
}

export function saveOrder(order: SavedOrder) {
  const others = savedOrders().filter(({ token }) => token !== order.token);
  if (others.length !== savedOrders().length) return;
  write([order, ...others]);
}

export const forgetOrder = (token: string) =>
  write(savedOrders().filter((order) => order.token !== token));

export const onStorage = (listener: () => void) => {
  window.addEventListener('storage', listener);
  return () => window.removeEventListener('storage', listener);
};

/** `null` tant que la page n'est pas prête dans le navigateur. */
export const useSavedOrders = () =>
  useSyncExternalStore<SavedOrder[] | null>(onStorage, savedOrders, () => null);
