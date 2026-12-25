export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

type Method = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';

/**
 * Appel depuis le navigateur, par le relais `/api` du site. Le serveur gratuit
 * s'endort : son réveil peut prendre une minute, d'où le long délai.
 */
export async function api<T>(
  path: string,
  method: Method = 'GET',
  data?: unknown,
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      cache: 'no-store',
      signal: AbortSignal.timeout(75_000),
      ...(data !== undefined && {
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      }),
    });
  } catch {
    throw new ApiError(
      'Connexion impossible. Vérifiez votre réseau et réessayez.',
      0,
    );
  }
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message = (body as { message?: string | string[] } | null)?.message;
    throw new ApiError(
      response.status >= 500
        ? 'Le service ne répond pas. Réessayez dans un instant.'
        : response.status === 429 && /throttler/i.test(String(message))
          ? 'Trop d’essais. Patientez une minute.'
          : [message].flat().filter(Boolean).join(' ') ||
            'Une erreur est survenue. Réessayez.',
      response.status,
    );
  }
  return body as T;
}

export const errorText = (error: unknown) =>
  error instanceof ApiError
    ? error.message
    : 'Une erreur est survenue. Réessayez.';

export const whatsappLink = (phone: string, text: string) =>
  `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
