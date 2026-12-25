'use client';

import { useSyncExternalStore } from 'react';
import { api } from './api';

export type PushState = 'loading' | 'unsupported' | 'install' | 'ask' | 'on' | 'denied';

const EVENT = 'pp-push';
const KEY = 'pp-push';
const isApple = () => /iPhone|iPad|iPod/.test(navigator.userAgent);
const isInstalled = () => matchMedia('(display-mode: standalone)').matches;

/** Les abonnements pris sur cet appareil : compte, commande ou administration. */
const followed = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]') as string[];
  } catch {
    return [];
  }
};

function read(path: string): PushState {
  if (!('serviceWorker' in navigator)) return 'unsupported';
  if (!('PushManager' in window) || !('Notification' in window)) {
    return isApple() && !isInstalled() ? 'install' : 'unsupported';
  }
  if (Notification.permission === 'denied') return 'denied';
  return Notification.permission === 'granted' && followed().includes(path) ? 'on' : 'ask';
}

const subscribe = (listener: () => void) => {
  window.addEventListener(EVENT, listener);
  return () => window.removeEventListener(EVENT, listener);
};

export const usePush = (path: string) =>
  useSyncExternalStore<PushState>(subscribe, () => read(path), () => 'loading');

const decode = (key: string) =>
  Uint8Array.from(
    atob(key.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(key.length / 4) * 4, '=')),
    (char) => char.charCodeAt(0),
  );

function remember(paths: string[]) {
  localStorage.setItem(KEY, JSON.stringify([...new Set(paths)].slice(-40)));
  window.dispatchEvent(new Event(EVENT));
}

/** `path` : route de l'API qui enregistre l'appareil. */
export async function enablePush(path: string) {
  // La permission se demande d'abord, tant que le geste du visiteur compte encore.
  const permission = await Notification.requestPermission();
  window.dispatchEvent(new Event(EVENT));
  if (permission !== 'granted') return false;
  const [registration, { key }] = await Promise.all([
    navigator.serviceWorker.ready,
    api<{ key: string | null }>('/push/key'),
  ]);
  if (!key) throw new Error('Notifications non configurées');
  const subscription =
    (await registration.pushManager.getSubscription()) ??
    (await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: decode(key),
    }));
  const { endpoint, keys } = subscription.toJSON();
  await api(path, 'POST', { endpoint, keys });
  remember([...followed(), path]);
  return true;
}

export async function disablePush(path: string) {
  const registration = await navigator.serviceWorker.getRegistration();
  const subscription = await registration?.pushManager.getSubscription();
  if (subscription) {
    await api(path, 'DELETE', { endpoint: subscription.endpoint });
  }
  remember(followed().filter((other) => other !== path));
}
