'use client';

import { useSyncExternalStore } from 'react';

export type Theme = 'auto' | 'clair' | 'sombre';
const EVENT = 'pp-theme';

const read = (): Theme => (document.documentElement.dataset.theme as Theme) ?? 'auto';
const subscribe = (listener: () => void) => {
  window.addEventListener(EVENT, listener);
  return () => window.removeEventListener(EVENT, listener);
};
export const useTheme = () => useSyncExternalStore<Theme>(subscribe, read, () => 'auto');

export function setTheme(theme: Theme) {
  if (theme === 'auto') delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = theme;
  try {
    if (theme === 'auto') localStorage.removeItem('pp-theme');
    else localStorage.setItem('pp-theme', theme);
  } catch {
    // Navigation privée : le choix tient jusqu'à la fermeture.
  }
  window.dispatchEvent(new Event(EVENT));
}
