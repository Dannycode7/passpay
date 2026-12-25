'use client';

import { useSyncExternalStore } from 'react';
import { ApiError, request } from './api';

const KEY = 'passpay-session';
const EVENT = 'passpay-session';

const read = () => {
  try {
    return localStorage.getItem(KEY) ?? '';
  } catch {
    return '';
  }
};

export function setSession(token: string | null) {
  if (token) localStorage.setItem(KEY, token);
  else localStorage.removeItem(KEY);
  window.dispatchEvent(new Event(EVENT));
}

const subscribe = (listener: () => void) => {
  window.addEventListener(EVENT, listener);
  window.addEventListener('storage', listener);
  return () => {
    window.removeEventListener(EVENT, listener);
    window.removeEventListener('storage', listener);
  };
};

/** `null` pendant l'affichage initial, '' si personne n'est connecté. */
export const useSession = () =>
  useSyncExternalStore<string | null>(subscribe, read, () => null);

export async function adminRequest<T>(
  path: string,
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE' = 'GET',
  data?: unknown,
): Promise<T> {
  try {
    return await request<T>(`/admin${path}`, {
      method,
      headers: { Authorization: `Bearer ${read()}` },
      body: data === undefined ? undefined : JSON.stringify(data),
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) setSession(null);
    throw error;
  }
}
