'use client';

import { useEffect, useState } from 'react';
import {
  putSeller,
  refreshSeller,
  seller,
  type SellerService,
  type SellerSettings,
  useSeller,
} from '@/lib/admin';
import { errorText } from '@/lib/api';
import { formatPhone, formatPrice, PHONE_PATTERN, plural } from '@/lib/format';
import { disablePush, usePush } from '@/lib/push';
import { type PaymentAccount, type PaymentMethod, PAYMENTS } from '@/lib/types';
import { useForm } from '@/lib/use-form';
import { FormNote } from '../form-note';
import { Cross } from '../icons';
import { Notify } from '../notify';
import { Pass } from '../pass';
import { ThemeChoice } from '../theme-choice';
import { PageTitle } from './bits';
import { Drawer, openPanel, usePanel } from './drawer';
import { ServiceForm } from './service-form';
import { leaveSeller } from './shell';

export function Counter() {
  const { data: settings } = useSeller<SellerSettings>('/settings');
  const { data: services, error } = useSeller<SellerService[]>('/services');
  const loaded = !!settings && !!services;
  // Lien venu de « Pour bien démarrer » : /admin/boutique#paiement
  useEffect(() => {
    if (loaded) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, [loaded]);
  return (
    <>
      <PageTitle>Boutique</PageTitle>
      <Catalogue services={services} error={error} />
      {settings && <Settings settings={settings} />}
      <div className="mt-6 grid grid-cols-1 items-start gap-6 xl:grid-cols-2">
        <Alerts settings={settings} />
        <section className="pad-host">
          <div className="paper pad">
            <h2 className="pad-title">Cet appareil</h2>
            <div className="mt-4">
              <ThemeChoice />
            </div>
            <button type="button" className="link tap mt-4" onClick={() => void leaveSeller()}>
              Se déconnecter
            </button>
          </div>
        </section>
      </div>
    </>
  );
}

function Catalogue({ services, error }: { services?: SellerService[]; error: string }) {
  const panel = usePanel('pass');
  const editing = services?.find(({ id }) => id === panel.value);
  return (
    <section className="mb-14">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
        <h2 className="text-xl">
          {services ? plural(services.filter(({ isActive }) => isActive).length, 'pass', 'pass') : 'Pass'}{' '}
          en vente
        </h2>
        <button type="button" className="btn" onClick={() => openPanel('pass', 'nouveau')}>
          Ajouter un pass
        </button>
      </div>
      {error && !services && <p className="text-alert">{error}</p>}
      <ul className="rack rack-small">
        {services?.map((service) => {
          const prices = service.plans
            .filter(({ isActive }) => isActive)
            .map(({ priceCents }) => priceCents);
          const hidden = !service.isActive || !prices.length;
          return (
            <li key={service.id}>
              <span className="hook" />
              <button
                type="button"
                onClick={() => openPanel('pass', service.id)}
                aria-label={`Modifier ${service.name}`}
                className={`rack-pass w-full text-left ${hidden ? 'opacity-45' : ''}`}
              >
                <Pass name={service.name} look={service}>
                  <div className="pass-row">
                    <span>{hidden ? 'Masqué' : prices.length > 1 ? 'dès' : ''}</span>
                    <span className="pass-price">
                      {prices.length ? formatPrice(Math.min(...prices)) : ''}
                    </span>
                  </div>
                </Pass>
              </button>
            </li>
          );
        })}
      </ul>
      <Drawer wide open={!!panel.value} onClose={panel.close} label="Pass">
        {(editing || panel.value === 'nouveau') && (
          <ServiceForm key={panel.value} service={editing ?? null} onDone={panel.close} />
        )}
      </Drawer>
    </section>
  );
}

type Row = PaymentAccount & { key: number };
let nextKey = 0;

async function save(settings: SellerSettings, change: object) {
  const { whatsapp, cdfRate, notice, payments } = settings;
  putSeller(
    '/settings',
    await seller<SellerSettings>('/settings', 'PUT', {
      whatsapp,
      cdfRate,
      notice,
      payments,
      ...change,
    }),
  );
  refreshSeller();
}

function Settings({ settings }: { settings: SellerSettings }) {
  const [rows, setRows] = useState<Row[]>(() =>
    settings.payments.map((payment) => ({ ...payment, key: nextKey++ })),
  );
  const edit = (key: number, change: Partial<Row>) =>
    setRows(rows.map((row) => (row.key === key ? { ...row, ...change } : row)));

  const payments = useForm(async () => {
    await save(settings, {
      payments: rows.map(({ method, number, holder }) => ({ method, number, holder })),
    });
    return 'C’est enregistré.';
  });
  const shop = useForm(async (form) => {
    const rate = String(form.get('cdfRate')).replace(/\D/g, '');
    await save(settings, {
      whatsapp: form.get('whatsapp'),
      cdfRate: rate ? Number(rate) : null,
      notice: form.get('notice'),
    });
    return 'C’est enregistré.';
  });

  return (
    <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-2">
      <section id="paiement" className="pad-host scroll-mt-6">
        <form onSubmit={payments.submit} className="paper pad pad-yellow">
          <h2 className="pad-title">Où vos clients paient</h2>
          <p className="mt-2">
            Ces numéros s’affichent sur la page d’une commande, avec le montant à envoyer.
          </p>
          <fieldset disabled={payments.busy} className="mt-2">
            <ul>
              {rows.map((row, i) => (
                <li key={row.key} className="border-b-[3px] border-[#17130a] py-4">
                  <div className="flex items-end gap-3">
                    <label className="field min-w-0 flex-1">
                      <span className="field-hint">Moyen</span>
                      <select
                        value={row.method}
                        onChange={(event) =>
                          edit(row.key, { method: event.target.value as PaymentMethod })
                        }
                        className="input"
                      >
                        {(Object.keys(PAYMENTS) as PaymentMethod[]).map((key) => (
                          <option key={key} value={key}>
                            {PAYMENTS[key]}
                          </option>
                        ))}
                      </select>
                    </label>
                    <button
                      type="button"
                      aria-label={`Retirer ${PAYMENTS[row.method]}, ligne ${i + 1}`}
                      onClick={() => setRows(rows.filter(({ key }) => key !== row.key))}
                      className="grid size-11 flex-none place-items-center rounded-[3px] hover:bg-black/10"
                    >
                      <Cross size={16} />
                    </button>
                  </div>
                  <div className="mt-3 grid gap-x-5 gap-y-3 sm:grid-cols-2">
                    <label className="field">
                      <span className="field-hint">
                        {row.method === 'OTHER' ? 'Consigne pour payer' : 'Numéro'}
                      </span>
                      <input
                        required
                        minLength={3}
                        maxLength={60}
                        inputMode={row.method === 'OTHER' ? 'text' : 'tel'}
                        value={row.number}
                        onChange={(event) => edit(row.key, { number: event.target.value })}
                        className="input"
                      />
                    </label>
                    <label className="field">
                      <span className="field-hint">Nom qui s’affiche au client</span>
                      <input
                        maxLength={60}
                        value={row.holder}
                        onChange={(event) => edit(row.key, { holder: event.target.value })}
                        className="input"
                      />
                    </label>
                  </div>
                </li>
              ))}
            </ul>
            {rows.length < 8 && (
              <button
                type="button"
                className="link tap mt-2"
                onClick={() =>
                  setRows([
                    ...rows,
                    {
                      key: nextKey++,
                      method:
                        (Object.keys(PAYMENTS) as PaymentMethod[]).find(
                          (key) => !rows.some(({ method }) => method === key),
                        ) ?? 'OTHER',
                      number: '',
                      holder: rows.at(-1)?.holder ?? '',
                    },
                  ])
                }
              >
                Ajouter un numéro
              </button>
            )}
          </fieldset>
          <FormNote error={payments.error} done={payments.done} />
          <button className="btn mt-5" disabled={payments.busy} aria-busy={payments.busy}>
            Enregistrer
          </button>
        </form>
      </section>

      <section className="pad-host">
        <form onSubmit={shop.submit} className="paper pad">
          <h2 className="pad-title">Votre boutique</h2>
          <fieldset disabled={shop.busy} className="mt-5 grid gap-5">
            <label className="field">
              <span className="field-label">Votre numéro WhatsApp</span>
              <input
                name="whatsapp"
                type="tel"
                required
                minLength={9}
                maxLength={20}
                pattern={PHONE_PATTERN}
                title="Un numéro complet, par exemple 085 555 01 23"
                defaultValue={formatPhone(settings.whatsapp)}
                className="input"
              />
              <span className="field-hint">Affiché aux clients et utilisé pour vos alertes.</span>
            </label>
            <label className="field">
              <span className="field-label">Un dollar en francs congolais (facultatif)</span>
              <input
                name="cdfRate"
                inputMode="numeric"
                placeholder="2300"
                defaultValue={settings.cdfRate ?? ''}
                className="input"
              />
              <span className="field-hint">
                Le site montre alors le montant en francs à côté du prix.
              </span>
            </label>
            <label className="field">
              <span className="field-label">Annonce en haut du site (facultatif)</span>
              <input
                name="notice"
                maxLength={200}
                placeholder="Livraisons suspendues dimanche"
                defaultValue={settings.notice}
                className="input"
              />
            </label>
          </fieldset>
          <FormNote error={shop.error} done={shop.done} />
          <button className="btn mt-6" disabled={shop.busy} aria-busy={shop.busy}>
            Enregistrer
          </button>
        </form>
      </section>
    </div>
  );
}

const GUIDE = 'https://www.callmebot.com/blog/free-api-whatsapp-messages/';

function Alerts({ settings }: { settings?: SellerSettings }) {
  const push = usePush('/admin/push');
  const [trial, setTrial] = useState('');
  const { busy, error, done, submit } = useForm(async (form, element) => {
    await save(settings!, { callmebotKey: String(form.get('key')).trim() });
    element.reset();
    return 'Clé enregistrée. Envoyez un essai pour vérifier.';
  });
  const active = !!settings?.whatsappAlerts;

  async function test() {
    setTrial('Envoi de l’essai');
    try {
      const { whatsapp, devices } = await seller<{ whatsapp: boolean; devices: number }>(
        '/settings/test',
        'POST',
        {},
      );
      setTrial(
        `WhatsApp : ${whatsapp ? 'message envoyé' : active ? 'refusé, vérifiez la clé et le numéro' : 'pas encore activé'}. Notifications : ${devices ? plural(devices, 'appareil prévenu', 'appareils prévenus') : 'aucun appareil'}.`,
      );
    } catch (reason) {
      setTrial(errorText(reason));
    }
  }

  return (
    <section id="alertes" className="pad-host scroll-mt-6">
      <div className="paper pad">
        <h2 className="pad-title">Vos alertes</h2>
        <h3 className="mt-5 text-lg">Sur cet appareil</h3>
        <div className="mt-2">
          <Notify
            path="/admin/push"
            label="Activer les notifications"
            done="Notifications actives sur cet appareil"
          />
          {push === 'on' && (
            <button
              type="button"
              className="link tap"
              onClick={() => void disablePush('/admin/push').catch(() => null)}
            >
              Les arrêter
            </button>
          )}
          {push === 'unsupported' && (
            <p className="text-soft">Ce navigateur ne reçoit pas de notifications.</p>
          )}
        </div>

        <h3 className="mt-7 text-lg">Sur WhatsApp</h3>
        {active ? (
          <p className="mt-1">Activées. Une nouvelle clé remplace l’ancienne.</p>
        ) : (
          <ol className="mt-2 list-decimal space-y-1 pl-5">
            <li>
              Ouvrez{' '}
              <a href={GUIDE} target="_blank" rel="noreferrer" className="link">
                la page de CallMeBot
              </a>{' '}
              et enregistrez son numéro dans vos contacts.
            </li>
            <li>Envoyez-lui la phrase indiquée, depuis votre WhatsApp.</li>
            <li>Collez ici la clé qu’il vous répond.</li>
          </ol>
        )}
        <form onSubmit={submit} className="mt-4">
          <label className="field max-w-xs">
            <span className="field-label">Clé CallMeBot</span>
            <input
              name="key"
              required
              minLength={3}
              maxLength={60}
              autoComplete="off"
              spellCheck={false}
              className="input code"
            />
          </label>
          <FormNote error={error} done={done} />
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
            <button className="btn" disabled={busy || !settings} aria-busy={busy}>
              Enregistrer la clé
            </button>
            <button type="button" className="link tap" onClick={() => void test()}>
              Envoyer un essai
            </button>
          </div>
        </form>
        <p className="mt-3 text-[0.9375rem]" aria-live="polite">
          {trial}
        </p>
        <p className="mt-3 text-[0.9375rem] text-soft">
          CallMeBot est un service gratuit indépendant. Les alertes ne contiennent ni le nom ni le
          numéro du client.
        </p>
      </div>
    </section>
  );
}
