'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { type SubmitEvent, useState, useSyncExternalStore } from 'react';
import { api, errorText } from '@/lib/api';
import { PHONE_PATTERN } from '@/lib/format';
import { setProfile } from '@/lib/profile';
import { savedOrders } from '@/lib/saved-orders';
import type { Account } from '@/lib/types';
import { MemberCard, MemberStrip } from './member-card';
import { PasswordField } from './password-field';

type Mode = 'inscription' | 'connexion';
const never = () => () => {};

/** Page où revenir après la connexion, sur ce site seulement. */
const safePath = (path: string | null) =>
  path && /^\/(?!\/|\\)/.test(path) ? path : '/compte';

/** Ouvrir un compte ou y entrer. La carte s'imprime au nom qu'on tape. */
export function EntryForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const next = useSyncExternalStore(
    never,
    () => safePath(new URLSearchParams(location.search).get('suite')),
    () => '/compte',
  );
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const joining = mode === 'inscription';
  const suite = next === '/compte' ? '' : `?suite=${encodeURIComponent(next)}`;

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError('');
    try {
      const account = await api<Account>(
        joining ? '/account/register' : '/account/login',
        'POST',
        {
          ...(joining && { name: form.get('name') }),
          phone: form.get('phone'),
          password: form.get('password'),
          orders: savedOrders().map(({ token }) => token),
        },
      );
      setProfile(account);
      router.replace(next);
    } catch (reason) {
      setError(errorText(reason));
      setBusy(false);
    }
  }

  return (
    <div className="grid items-center gap-x-[clamp(2rem,7vw,7rem)] gap-y-8 md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
      <div className="pad-host">
        <h1 className="display title mb-7">{joining ? 'Votre carte client' : 'Content de vous revoir'}</h1>
        <div className="-mb-4 md:hidden">
          <MemberStrip name={joining ? name : 'Mes pass'} />
        </div>
        <form onSubmit={submit} className="paper pad">
          <h2 className="pad-title">{joining ? 'Ouvrir un compte' : 'Connexion'}</h2>
          <fieldset disabled={busy} className="mt-5 grid gap-5">
            {joining && (
              <label className="field">
                <span className="field-label">Votre nom</span>
                <input
                  name="name"
                  autoComplete="name"
                  required
                  minLength={2}
                  maxLength={80}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="input"
                />
              </label>
            )}
            <label className="field">
              <span className="field-label">Votre numéro WhatsApp</span>
              <input
                name="phone"
                type="tel"
                autoComplete={joining ? 'tel' : 'username'}
                required
                minLength={9}
                maxLength={20}
                pattern={PHONE_PATTERN}
                title="Un numéro complet, par exemple 085 555 01 23"
                placeholder="085 555 01 23"
                className="input"
              />
            </label>
            <PasswordField
              name="password"
              label={joining ? 'Choisissez un mot de passe' : 'Mot de passe'}
              fresh={joining}
            />
          </fieldset>
          {error && (
            <p role="alert" className="mt-5 bg-[#17130a] p-4 font-medium text-white">
              {error}
            </p>
          )}
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
            <button className="btn grow sm:grow-0" disabled={busy} aria-busy={busy}>
              {busy
                ? joining
                  ? 'Impression de votre carte'
                  : 'Un instant'
                : joining
                  ? 'Créer mon compte'
                  : 'Me connecter'}
            </button>
            {!joining && (
              <Link href="/mot-de-passe-oublie" className="link tap">
                Mot de passe oublié
              </Link>
            )}
          </div>
        </form>
        <p className="mt-6">
          {joining ? 'Vous avez déjà un compte\u00a0? ' : 'Pas encore de compte\u00a0? '}
          <Link href={`${joining ? '/connexion' : '/inscription'}${suite}`} className="link tap">
            {joining ? 'Connectez-vous' : 'Créez-le'}
          </Link>
        </p>
      </div>
      <div className="mx-auto hidden w-[min(100%,22rem,44svh)] self-start md:-mt-[7.5rem] md:block">
        <MemberCard name={joining ? name : 'Mes pass'} />
      </div>
    </div>
  );
}
