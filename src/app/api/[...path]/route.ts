import { revalidateTag } from 'next/cache';
import { after, NextResponse, type NextRequest } from 'next/server';
import { API_URL, SHOP_TAG } from '@/lib/server';

/*
 * Relais entre le navigateur et l'API. Les jetons de session restent dans des
 * cookies illisibles par les scripts de la page, et l'API n'est jamais appelée
 * depuis un autre site.
 */
export const maxDuration = 60;

const CUSTOMER = 'pp_session';
const SELLER = 'pp_admin';
const HOUR = 3600;
const OPEN = /^(orders|account|admin|push\/key$|auth\/login$)(\/|$)/;
const SIGN_IN = /^account\/(register|login|reset)$/;
const SHOP_CHANGE = /^admin\/(services|settings)(\/|$)/;

const refuse = (status: number, message: string) =>
  NextResponse.json({ message }, { status });

function setCookie(response: NextResponse, name: string, value: string, hours: number) {
  response.cookies.set(name, value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: name === SELLER ? 'strict' : 'lax',
    path: '/api',
    maxAge: hours * HOUR,
  });
}

async function relay(
  request: NextRequest,
  { params }: RouteContext<'/api/[...path]'>,
) {
  const path = (await params).path.map(encodeURIComponent).join('/');
  if (!OPEN.test(path)) return refuse(404, 'Adresse inconnue');

  const writes = request.method !== 'GET';
  if (writes) {
    const origin = request.headers.get('origin') ?? '';
    if (origin.replace(/^https?:\/\//, '') !== request.headers.get('host')) {
      return refuse(403, 'Demande refusée');
    }
  }

  const headers = new Headers({
    'x-proxy-secret': process.env.PROXY_SECRET ?? '',
    'x-client-ip': request.headers.get('x-real-ip') ?? '',
    'user-agent': request.headers.get('user-agent') ?? '',
  });
  const forSeller = path.startsWith('admin');
  const token = request.cookies.get(forSeller ? SELLER : CUSTOMER)?.value;
  if (token && forSeller) headers.set('authorization', `Bearer ${token}`);
  else if (token) headers.set('x-session', token);
  const body = writes ? await request.text() : undefined;
  if (body) headers.set('content-type', 'application/json');

  let answer: Response;
  try {
    answer = await fetch(`${API_URL}/${path}${request.nextUrl.search}`, {
      method: request.method,
      headers,
      body: body || undefined,
      cache: 'no-store',
      signal: AbortSignal.timeout(58_000),
    });
  } catch {
    return refuse(503, 'Le service ne répond pas');
  }

  const data: unknown = await answer.json().catch(() => null);
  const signedIn =
    answer.ok && (SIGN_IN.test(path) || path === 'auth/login')
      ? (data as { token: string; account?: unknown })
      : null;
  const response = NextResponse.json(
    signedIn ? (signedIn.account ?? { ok: true }) : data,
    { status: answer.status, headers: { 'Cache-Control': 'no-store' } },
  );
  if (signedIn) {
    if (path === 'auth/login') setCookie(response, SELLER, signedIn.token, 12);
    else setCookie(response, CUSTOMER, signedIn.token, 24 * 60);
  }
  const expired = answer.status === 401 && !!token;
  const leaves = path === 'account/logout' || path === 'account/delete';
  if (expired || (leaves && answer.ok)) {
    setCookie(response, forSeller ? SELLER : CUSTOMER, '', 0);
  }
  if (answer.ok && writes && SHOP_CHANGE.test(path)) {
    revalidateTag(SHOP_TAG, { expire: 0 });
    // L'accueil est refait tout de suite, tant que l'API est réveillée.
    after(() => fetch(new URL('/', request.url)).catch(() => null));
  }
  return response;
}

export {
  relay as GET,
  relay as POST,
  relay as PATCH,
  relay as PUT,
  relay as DELETE,
};
