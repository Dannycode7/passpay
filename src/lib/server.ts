import 'server-only';
import { cache } from 'react';
import type { Service, Shop } from './types';

export const API_URL = (
  process.env.API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  'http://localhost:10000'
).replace(/\/$/, '');

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
).replace(/\/$/, '');

/** Le vendeur modifie la boutique : ces pages sont alors refaites aussitôt. */
export const SHOP_TAG = 'boutique';

/**
 * Lecture publique, gardée une heure. Si l'API dort, l'erreur laisse en place la
 * dernière page connue.
 */
async function read<T>(path: string): Promise<T> {
  const response = await fetch(API_URL + path, {
    next: { revalidate: 3600, tags: [SHOP_TAG] },
    signal: AbortSignal.timeout(90_000),
  });
  if (!response.ok) throw new Error(`${path} : réponse ${response.status}`);
  return response.json() as Promise<T>;
}

export const getServices = cache(() => read<Service[]>('/services'));
export const getShop = cache(() => read<Shop>('/settings'));
