'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api, ApiError, errorText, whatsappLink } from '@/lib/api';
import { setProfile } from '@/lib/profile';
import type { Account, Shop } from '@/lib/types';
import { PHONE_PATTERN } from '@/lib/format';
import { useForm } from '@/lib/use-form';
import { FormNote } from '../form-note';
import { WhatsApp } from '../icons';
import { Printer } from '../printer';
import { PasswordField } from './password-field';

/** Le vendeur envoie le lien au numéro du compte : c'est ce qui prouve qu'il est à vous. */
export function Forgot({ shop }: { shop: Shop }) {
  const [sent, setSent] = useState(false);
  const { busy, error, submit } = useForm(async (form) => {
    await api('/account/forgot', 'POST', { phone: form.get('phone') });
    setSent(true);
  });
  return (
    <div className="pad-host mx-auto w-full max-w-2xl">
      <h1 className="display title mb-7">Mot de passe oublié</h1>
      {sent ? (
        <div className="paper pad">
          <h2 className="pad-title">Demande reçue</h2>
          <p className="mt-4 max-w-[50ch]">
            Si ce numéro a un compte, vous allez recevoir un lien sur WhatsApp pour choisir un
            nouveau mot de passe. Il vient de nous, au numéro habituel.
          </p>
          <a
            className="btn mt-6"
            href={whatsappLink(
              shop.whatsapp,
              'Bonjour, j’ai demandé un nouveau mot de passe pour mon compte PassPay.',
            )}
          >
            <WhatsApp /> Nous le signaler aussi
          </a>
        </div>
      ) : (
        <form onSubmit={submit} className="paper pad">
          <h2 className="pad-title">Retrouver l’accès</h2>
          <p className="mt-3 max-w-[50ch]">
            Indiquez le numéro de votre compte. Nous y enverrons un lien sur WhatsApp.
          </p>
          <label className="field mt-5">
            <span className="field-label">Votre numéro WhatsApp</span>
            <input
              name="phone"
              type="tel"
              autoComplete="tel"
              required
              minLength={9}
              maxLength={20}
              pattern={PHONE_PATTERN}
              title="Un numéro complet, par exemple 085 555 01 23"
              placeholder="085 555 01 23"
              className="input"
            />
          </label>
          <FormNote error={error} />
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
            <button className="btn grow sm:grow-0" disabled={busy} aria-busy={busy}>
              {busy ? 'Envoi' : 'Recevoir un lien'}
            </button>
            <Link href="/connexion" className="link tap">
              Retour à la connexion
            </Link>
          </div>
        </form>
      )}
    </div>
  );
}

export function Reset({ token }: { token: string }) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [bad, setBad] = useState('');
  const { busy, error, submit } = useForm(async (form) => {
    const account = await api<Account>('/account/reset', 'POST', {
      token,
      password: form.get('password'),
    });
    setProfile(account);
    router.replace('/compte');
  });

  useEffect(() => {
    void (async () => {
      try {
        setName((await api<{ name: string }>(`/account/reset/${token}`)).name);
      } catch (reason) {
        setBad(
          reason instanceof ApiError && reason.status === 400
            ? reason.message
            : errorText(reason),
        );
      }
    })();
  }, [token]);

  return (
    <div className="pad-host mx-auto w-full max-w-2xl">
      <h1 className="display title mb-7">Nouveau mot de passe</h1>
      {bad ? (
        <div className="paper pad">
          <h2 className="pad-title">Lien inutilisable</h2>
          <p className="mt-4">{bad}</p>
          <Link href="/mot-de-passe-oublie" className="btn mt-6">
            Demander un autre lien
          </Link>
        </div>
      ) : name ? (
        <form onSubmit={submit} className="paper pad">
          <h2 className="pad-title">Bonjour {name}</h2>
          <div className="mt-5">
            <PasswordField name="password" label="Choisissez un mot de passe" fresh />
          </div>
          <FormNote error={error} />
          <button className="btn mt-6" disabled={busy} aria-busy={busy}>
            Enregistrer et me connecter
          </button>
        </form>
      ) : (
        <Printer title="On vérifie votre lien" />
      )}
    </div>
  );
}
