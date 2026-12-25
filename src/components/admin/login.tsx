'use client';

import { useState } from 'react';
import { Logo } from '@/components/logo';
import { setSession } from '@/lib/admin';
import { request } from '@/lib/api';

export function Login() {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError('');
    try {
      const { token } = await request<{ token: string }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: form.get('email'), password: form.get('password') }),
      });
      setSession(token);
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-dvh place-items-center px-4">
      <form onSubmit={submit} className="panel w-full max-w-sm p-6 sm:p-8">
        <Logo />
        <h1 className="mt-6 text-2xl font-bold">Espace vendeur</h1>
        <label className="mt-5 block">
          <span className="mb-1.5 block font-medium">E-mail</span>
          <input name="email" type="email" required autoComplete="username" className="field" />
        </label>
        <label className="mt-4 block">
          <span className="mb-1.5 block font-medium">Mot de passe</span>
          <input name="password" type="password" required autoComplete="current-password" className="field" />
        </label>
        {error && (
          <p role="alert" className="mt-4 rounded-lg bg-bad-tint px-4 py-3 text-bad">
            {error}
          </p>
        )}
        <button type="submit" disabled={busy} className="btn mt-6 w-full">
          {busy ? 'Connexion… (jusqu’à une minute)' : 'Se connecter'}
        </button>
      </form>
    </main>
  );
}
