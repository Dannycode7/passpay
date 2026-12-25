import { NextResponse } from 'next/server';

export function POST() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set('pp_admin', '', { path: '/api', maxAge: 0 });
  return response;
}
