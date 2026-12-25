import type { Service } from './types';

export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:10000'
).replace(/\/$/, '');

const SHOP_PHONE = (
  process.env.NEXT_PUBLIC_WHATSAPP || '243853387189'
).replace(/\D/g, '');

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

/** Le serveur gratuit s'endort : son réveil peut prendre une minute, d'où le long délai. */
export async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(API_URL + path, {
      cache: 'no-store',
      signal: AbortSignal.timeout(90_000),
      ...init,
      headers: {
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
        ...init.headers,
      },
    });
  } catch {
    throw new ApiError('Connexion impossible. Vérifiez votre réseau et réessayez.', 0);
  }
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      response.status === 429
        ? 'Trop d’essais. Patientez une minute.'
        : response.status >= 500
          ? 'Le service est momentanément indisponible. Réessayez.'
          : [body?.message].flat().filter(Boolean).join(', ') || 'Une erreur est survenue';
    throw new ApiError(message, response.status);
  }
  return body as T;
}

/** Côté serveur. Si l'API dort, l'erreur laisse en place la dernière page connue. */
export async function getServices(): Promise<Service[]> {
  const response = await fetch(`${API_URL}/services`, {
    next: { revalidate: 60 },
    signal: AbortSignal.timeout(90_000),
  });
  if (!response.ok) throw new Error(`Catalogue indisponible (${response.status})`);
  return response.json();
}

export const whatsappLink = (text: string, phone = SHOP_PHONE) =>
  `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
