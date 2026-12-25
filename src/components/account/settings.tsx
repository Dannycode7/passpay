'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { formatMoment, formatPhone, PHONE_PATTERN } from '@/lib/format';
import { setProfile } from '@/lib/profile';
import { disablePush, usePush } from '@/lib/push';
import type { Account, Device } from '@/lib/types';
import { useForm } from '@/lib/use-form';
import { FormNote } from '../form-note';
import { Notify } from '../notify';
import { ThemeChoice } from '../theme-choice';
import { useAccount } from './account-context';
import { PasswordField } from './password-field';

export function Settings() {
  return (
    <>
      <h1 className="sr-only">Réglages</h1>
      <div className="grid grid-cols-1 items-start gap-[clamp(1.25rem,3vw,2.5rem)] lg:grid-cols-2">
        <div className="grid grid-cols-1 gap-[inherit]">
          <Identity />
          <Password />
        </div>
        <div className="grid grid-cols-1 gap-[inherit]">
          <Devices />
          <Comfort />
          <Close />
        </div>
      </div>
    </>
  );
}

function Identity() {
  const { account, setAccount } = useAccount();
  const shownPhone = formatPhone(account.phone);
  const [phone, setPhone] = useState(shownPhone);
  const changesPhone = phone.replace(/\D/g, '') !== account.phone;
  const { busy, error, done, submit } = useForm(async (form) => {
    const saved = await api<Omit<Account, 'orders'>>('/account', 'PATCH', {
      name: form.get('name'),
      phone,
      password: form.get('confirm') || undefined,
    });
    setAccount({ ...account, ...saved });
    setPhone(formatPhone(saved.phone));
    return 'C’est enregistré.';
  });
  return (
    <section className="pad-host">
      <form onSubmit={submit} className="paper pad">
        <h2 className="pad-title">Vos informations</h2>
        <fieldset disabled={busy} className="mt-5 grid gap-5">
          <label className="field">
            <span className="field-label">Nom</span>
            <input
              name="name"
              autoComplete="name"
              required
              minLength={2}
              maxLength={80}
              defaultValue={account.name}
              className="input"
            />
          </label>
          <label className="field">
            <span className="field-label">Numéro WhatsApp</span>
            <input
              type="tel"
              autoComplete="tel"
              required
              minLength={9}
              maxLength={20}
              pattern={PHONE_PATTERN}
              title="Un numéro complet, par exemple 085 555 01 23"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              className="input"
            />
            <span className="field-hint">Il sert à vous connecter et à vous écrire.</span>
          </label>
          {changesPhone && (
            <PasswordField name="confirm" label="Votre mot de passe, pour changer de numéro" />
          )}
        </fieldset>
        <FormNote error={error} done={done} />
        <button className="btn mt-6" disabled={busy} aria-busy={busy}>
          Enregistrer
        </button>
      </form>
    </section>
  );
}

function Password() {
  const { busy, error, done, submit } = useForm(async (form, element) => {
    await api('/account/password', 'POST', {
      current: form.get('current'),
      next: form.get('next'),
    });
    element.reset();
    return 'Mot de passe changé. Vos autres appareils sont déconnectés.';
  });
  return (
    <section className="pad-host">
      <form onSubmit={submit} className="paper pad">
        <h2 className="pad-title">Mot de passe</h2>
        <fieldset disabled={busy} className="mt-5 grid gap-5">
          <PasswordField name="current" label="Mot de passe actuel" />
          <PasswordField name="next" label="Nouveau mot de passe" fresh />
        </fieldset>
        <FormNote error={error} done={done} />
        <button className="btn mt-6" disabled={busy} aria-busy={busy}>
          Changer
        </button>
      </form>
    </section>
  );
}

/** « Chrome sur Android », à partir de ce que le navigateur dit de lui-même. */
function deviceName(agent: string) {
  const browser =
    /Edg/.test(agent) ? 'Edge'
    : /OPR|Opera/.test(agent) ? 'Opera'
    : /SamsungBrowser/.test(agent) ? 'Samsung Internet'
    : /Firefox|FxiOS/.test(agent) ? 'Firefox'
    : /Chrome|CriOS/.test(agent) ? 'Chrome'
    : /Safari/.test(agent) ? 'Safari'
    : 'Navigateur';
  const system =
    /iPhone/.test(agent) ? 'iPhone'
    : /iPad/.test(agent) ? 'iPad'
    : /Android/.test(agent) ? 'Android'
    : /Windows/.test(agent) ? 'Windows'
    : /Mac OS/.test(agent) ? 'Mac'
    : /Linux/.test(agent) ? 'Linux'
    : 'un appareil inconnu';
  return `${browser} sur ${system}`;
}

function Devices() {
  const router = useRouter();
  const [devices, setDevices] = useState<Device[] | null>(null);
  const load = useCallback(async () => {
    setDevices(await api<Device[]>('/account/sessions').catch(() => []));
  }, []);
  useEffect(() => {
    void (async () => load())();
  }, [load]);

  async function leave() {
    await api('/account/logout', 'POST', {}).catch(() => null);
    setProfile(null);
    router.replace('/');
  }

  return (
    <section className="pad-host">
      <div className="paper pad">
        <h2 className="pad-title">Appareils connectés</h2>
        <ul className="mt-3">
          {devices?.map((device) => (
            <li
              key={device.id}
              className="flex min-h-16 items-center justify-between gap-4 border-b-[1.5px] border-[#17130a26]"
            >
              <p className="min-w-0 py-2">
                <b className="block">{deviceName(device.userAgent)}</b>
                <span className="text-[0.9375rem] text-soft">
                  {device.current ? 'Cet appareil' : `Vu le ${formatMoment(device.lastSeenAt)}`}
                </span>
              </p>
              <button
                type="button"
                className="link tap flex-none"
                onClick={async () => {
                  if (device.current) return leave();
                  await api(`/account/sessions/${device.id}`, 'DELETE').catch(() => null);
                  await load();
                }}
              >
                Déconnecter
              </button>
            </li>
          )) ?? <li className="py-4 text-soft">Un instant.</li>}
        </ul>
        {!!devices && devices.length > 2 && (
          <button
            type="button"
            className="link tap mt-3"
            onClick={async () => {
              await api('/account/sessions', 'DELETE').catch(() => null);
              await load();
            }}
          >
            Déconnecter tous les autres
          </button>
        )}
      </div>
    </section>
  );
}

function Comfort() {
  const push = usePush('/account/push');
  return (
    <section className="pad-host">
      <div className="paper pad">
        <h2 className="pad-title">Alertes et affichage</h2>
        <div className="mt-4">
          <Notify
            path="/account/push"
            label="Activer les notifications"
            done="Notifications actives sur cet appareil"
          />
          {push === 'on' && (
            <button
              type="button"
              className="link tap"
              onClick={() => void disablePush('/account/push').catch(() => null)}
            >
              Les arrêter
            </button>
          )}
          {push === 'unsupported' && (
            <p className="text-soft">Ce navigateur ne reçoit pas de notifications.</p>
          )}
          <p className="mt-2 text-[0.9375rem] text-soft">
            Pour vos accès prêts, un mot de passe changé ou un pass qui se termine. Rien d’autre.
          </p>
        </div>
        <div className="mt-6">
          <ThemeChoice />
        </div>
      </div>
    </section>
  );
}

function Close() {
  const router = useRouter();
  const [asking, setAsking] = useState(false);
  const { busy, error, submit } = useForm(async (form) => {
    await api('/account/delete', 'POST', { password: form.get('goodbye') });
    setProfile(null);
    router.replace('/');
  });
  return (
    <section className="pad-host">
      <form onSubmit={submit} className="paper pad">
        <h2 className="pad-title">Fermer le compte</h2>
        <p className="mt-3 max-w-[50ch]">
          Votre nom, votre numéro et vos appareils connectés sont effacés du compte. Vos pass en
          cours restent valables avec leur lien privé, et le vendeur garde la trace des ventes.
        </p>
        {asking ? (
          <>
            <div className="mt-5">
              <PasswordField name="goodbye" label="Votre mot de passe, pour confirmer" />
            </div>
            <FormNote error={error} />
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
              <button className="btn bg-stamp text-white" disabled={busy} aria-busy={busy}>
                Fermer mon compte
              </button>
              <button type="button" className="link tap" onClick={() => setAsking(false)}>
                Le garder
              </button>
            </div>
          </>
        ) : (
          <button type="button" className="link tap mt-3" onClick={() => setAsking(true)}>
            Fermer mon compte
          </button>
        )}
      </form>
    </section>
  );
}
