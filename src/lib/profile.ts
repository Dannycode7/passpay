'use client';

import { useSyncExternalStore } from 'react';
import { onStorage } from './saved-orders';

/**
 * Nom et numéro du client connecté, pour remplir le bon de commande sans attendre
 * l'API. La vraie session est dans un cookie que cette page ne peut pas lire.
 */
export type Profile = { name: string; phone: string };

const KEY = 'pp-profil';
let raw: string | null = null;
let cached: Profile | null = null;

function read(): Profile | null {
  try {
    const value = localStorage.getItem(KEY);
    if (value !== raw) {
      raw = value;
      cached = value ? (JSON.parse(value) as Profile) : null;
    }
    return cached;
  } catch {
    return null;
  }
}

export function setProfile(profile: Profile | null) {
  try {
    if (profile) {
      const { name, phone } = profile;
      localStorage.setItem(KEY, JSON.stringify({ name, phone }));
    } else localStorage.removeItem(KEY);
    window.dispatchEvent(new Event('storage'));
  } catch {
    // Navigation privée : le bon de commande se remplira à la main.
  }
}

/** `undefined` pendant le premier affichage, `null` si personne n'est connecté. */
export const useProfile = () =>
  useSyncExternalStore<Profile | null | undefined>(onStorage, read, () => undefined);
