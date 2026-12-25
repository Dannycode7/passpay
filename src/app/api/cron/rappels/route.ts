import type { NextRequest } from 'next/server';
import { API_URL } from '@/lib/server';

export const maxDuration = 120;

/** Lancé chaque matin par Vercel (vercel.json) : rappels de fin de pass. */
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return new Response('Refusé', { status: 401 });
  }
  const answer = await fetch(`${API_URL}/tasks/reminders`, {
    method: 'POST',
    headers: { 'x-proxy-secret': process.env.PROXY_SECRET ?? '' },
    signal: AbortSignal.timeout(110_000),
  });
  return Response.json(await answer.json(), { status: answer.status });
}
