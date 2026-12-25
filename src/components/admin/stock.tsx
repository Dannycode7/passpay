'use client';

import { useEffect, useState } from 'react';
import {
  refreshSeller,
  seller,
  type SellerService,
  type Slot,
  type StockAccount,
  type StockDetail,
  useNow,
  useSeller,
} from '@/lib/admin';
import { errorText } from '@/lib/api';
import { countdown, DAY, daysLeft, formatShortDay, plural } from '@/lib/format';
import { accessChanged } from '@/lib/messages';
import { useForm } from '@/lib/use-form';
import { FormNote } from '../form-note';
import { Cross } from '../icons';
import { PassStrip } from '../pass-strip';
import { Printer } from '../printer';
import { Message, PageTitle } from './bits';
import { Drawer, openPanel, usePanel } from './drawer';
import { useDesk } from './shell';

/** Les comptes du vendeur, chacun avec ses profils libres ou occupés. */
export function Stock() {
  const { data: accounts, error } = useSeller<StockAccount[]>('/stock');
  const panel = usePanel('compte');
  const free = accounts?.flatMap(({ slots }) => slots).filter(({ holder }) => !holder).length ?? 0;

  return (
    <>
      <PageTitle
        aside={
          <button type="button" className="btn" onClick={() => openPanel('compte', 'nouveau')}>
            Ajouter un compte
          </button>
        }
      >
        {accounts?.length ? plural(free, 'profil libre', 'profils libres') : 'Stock'}
      </PageTitle>
      {error && !accounts && <p className="text-alert">{error}</p>}
      {accounts && !accounts.length && (
        <div className="max-w-[56ch] text-lg">
          <p>
            Rangez ici les comptes que vous avez achetés, avec leurs profils et leurs codes PIN. À la
            livraison, vous choisissez un profil libre et le client reçoit ses accès.
          </p>
          <p className="mt-3">
            Quand un mot de passe change, corrigez-le ici : il se met à jour sur le pass de tous les
            clients du compte. Les mots de passe sont chiffrés.
          </p>
        </div>
      )}
      <ul className="grid items-start gap-x-6 gap-y-8 [grid-template-columns:repeat(auto-fill,minmax(min(100%,22rem),1fr))]">
        {accounts?.map((account) => (
          <Account key={account.id} account={account} onEdit={() => openPanel('compte', account.id)} />
        ))}
      </ul>
      <Drawer open={!!panel.value} onClose={panel.close} label="Compte du stock">
        {panel.value && <AccountForm key={panel.value} id={panel.value} onDone={panel.close} />}
      </Drawer>
    </>
  );
}

function Account({ account, onEdit }: { account: StockAccount; onEdit: () => void }) {
  const { open } = useDesk();
  const now = useNow();
  const due = account.renewsAt ? new Date(account.renewsAt).getTime() - now : null;
  const free = account.slots.filter(({ holder }) => !holder).length;
  return (
    <li>
      <PassStrip
        name={account.service.name}
        look={account.service}
        aside={free ? plural(free, 'libre') : 'Complet'}
      />
      <div className="paper relative -mt-4 p-4 shadow-[0_0_0_1.5px_#17130a1f]">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="truncate text-lg leading-snug">{account.label}</h2>
            {account.renewsAt && (
              <p className={`text-[0.9375rem] ${due! < 5 * DAY ? 'font-bold text-stamp' : 'text-soft'}`}>
                {due! < 0 ? 'À payer depuis le' : 'À payer le'} {formatShortDay(account.renewsAt)}
              </p>
            )}
          </div>
          <button type="button" className="link tap -my-1.5" onClick={onEdit}>
            Modifier
          </button>
        </div>
        <ul className="mt-3 grid grid-cols-2 gap-2">
          {account.slots.map((slot) => (
            <li key={slot.id}>
              {slot.holder ? (
                <button
                  type="button"
                  onClick={() => open(slot.holder!.id)}
                  className="flex h-full min-h-[4.25rem] w-full flex-col justify-center rounded-[3px] bg-[#17130a] px-3 py-2 text-left leading-tight text-white hover:bg-[#3a3325]"
                >
                  <b className="line-clamp-1">{slot.holder.customerName}</b>
                  <span className="text-[0.875rem] opacity-80">
                    Profil {slot.profile},{' '}
                    {countdown(Math.max(0, daysLeft(slot.holder.expiresAt, now))).toLowerCase()}
                  </span>
                </button>
              ) : (
                <Free slot={slot} />
              )}
            </li>
          ))}
        </ul>
      </div>
    </li>
  );
}

const Free = ({ slot }: { slot: Slot }) => (
  <p
    className={`flex h-full min-h-[4.25rem] flex-col justify-center rounded-[3px] border-2 border-dashed px-3 py-2 leading-tight ${
      slot.staleOf ? 'border-[#c8161f]' : 'border-[#17130a66]'
    }`}
  >
    <b className="line-clamp-1">Profil {slot.profile}</b>
    <span className={`text-[0.875rem] ${slot.staleOf ? 'text-stamp' : 'text-soft'}`}>
      {slot.staleOf ? 'Code PIN à changer' : 'Libre'}
    </span>
  </p>
);

type Row = { key: number; id?: string; profile: string; pin: string; taken?: string };
type Affected = { customerName: string; customerPhone: string; token: string };

function AccountForm({ id, onDone }: { id: string; onDone: () => void }) {
  const isNew = id === 'nouveau';
  const { data: services } = useSeller<SellerService[]>('/services');
  const [detail, setDetail] = useState<StockDetail | null>(null);
  const [problem, setProblem] = useState('');

  useEffect(() => {
    if (isNew) return;
    void (async () => {
      try {
        setDetail(await seller<StockDetail>(`/stock/${id}`));
      } catch (reason) {
        setProblem(errorText(reason));
      }
    })();
  }, [id, isNew]);

  if (problem) return <p className="text-lg font-bold">{problem}</p>;
  if (!services || (!isNew && !detail)) return <Printer title="On ouvre le compte" />;
  return <Editor services={services} detail={detail} onDone={onDone} />;
}

let nextKey = 0;
const emptyRow = (profile: string): Row => ({ key: nextKey++, profile, pin: '' });

function Editor({
  services,
  detail,
  onDone,
}: {
  services: SellerService[];
  detail: StockDetail | null;
  onDone: () => void;
}) {
  const [rows, setRows] = useState<Row[]>(
    () =>
      detail?.slots.map(({ id, profile, pin, holder }) => ({
        key: nextKey++,
        id,
        profile,
        pin: pin ?? '',
        taken: holder?.customerName,
      })) ?? [1, 2, 3, 4, 5].map((n) => emptyRow(String(n))),
  );
  const [affected, setAffected] = useState<Affected[] | null>(null);
  const [asking, setAsking] = useState(false);
  const edit = (key: number, change: Partial<Row>) =>
    setRows(rows.map((row) => (row.key === key ? { ...row, ...change } : row)));

  const { busy, error, submit } = useForm(async (form) => {
    const value = (name: string) => String(form.get(name) ?? '').trim();
    const data = {
      serviceId: value('serviceId'),
      label: value('label'),
      email: value('email'),
      password: String(form.get('password')),
      instructions: value('instructions'),
      renewsAt: value('renewsAt') ? `${value('renewsAt')}T12:00:00Z` : null,
      slots: rows.map(({ id, profile, pin }) => ({ id, profile, pin })),
    };
    if (detail) {
      const result = await seller<{ affected: Affected[] }>(`/stock/${detail.id}`, 'PATCH', data);
      refreshSeller();
      if (result.affected.length) return setAffected(result.affected);
    } else {
      await seller('/stock', 'POST', data);
      refreshSeller();
    }
    onDone();
  });

  if (affected) {
    const serviceName = detail!.service.name;
    return (
      <>
        <h2 className="display text-3xl">C’est changé sur leur pass</h2>
        <p className="mt-3 max-w-[46ch]">
          {plural(affected.length, 'client voit', 'clients voient')} déjà les nouveaux accès. Ceux
          qui ont activé les notifications sont prévenus. Pour les autres, un message suffit.
        </p>
        <ul className="rows mt-5">
          {affected.map((client) => (
            <li key={client.token} className="row">
              <b className="min-w-0 flex-1 truncate">{client.customerName}</b>
              <Message
                phone={client.customerPhone}
                text={accessChanged({ ...client, serviceName })}
                plain
              >
                Prévenir
              </Message>
            </li>
          ))}
        </ul>
        <button type="button" className="btn mt-6" onClick={onDone}>
          Terminé
        </button>
      </>
    );
  }

  return (
    <form onSubmit={submit} className="pad-host">
      <div className="paper pad">
        <h2 className="pad-title">{detail ? detail.label : 'Nouveau compte'}</h2>
        <fieldset disabled={busy} className="mt-5 grid gap-x-6 gap-y-5 sm:grid-cols-2">
          <label className="field">
            <span className="field-label">Service</span>
            <select name="serviceId" required defaultValue={detail?.service.id} className="input">
              {services.map((service) => (
                <option key={service.id} value={service.id}>
                  {service.name}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span className="field-label">Nom pour vous</span>
            <input
              name="label"
              required
              maxLength={80}
              placeholder="Netflix A"
              defaultValue={detail?.label}
              className="input"
            />
          </label>
          <label className="field sm:col-span-2">
            <span className="field-label">E-mail ou identifiant</span>
            <input
              name="email"
              required
              minLength={3}
              maxLength={200}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              defaultValue={detail?.email}
              className="input"
            />
          </label>
          <label className="field sm:col-span-2">
            <span className="field-label">Mot de passe</span>
            <input
              name="password"
              required
              maxLength={200}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              defaultValue={detail?.password}
              className="input code"
            />
          </label>
          <fieldset className="sm:col-span-2">
            <legend className="field-label">Profils et codes PIN</legend>
            <ul className="mt-1">
              {rows.map((row, i) => (
                <li key={row.key} className="border-b-[1.5px] border-[#17130a26] py-1.5">
                  <div className="flex items-end gap-3">
                    <input
                      aria-label={`Profil ${i + 1}`}
                      required
                      maxLength={80}
                      value={row.profile}
                      onChange={(event) => edit(row.key, { profile: event.target.value })}
                      className="input min-w-0 flex-[1.6]"
                    />
                    <input
                      aria-label={`Code PIN du profil ${i + 1}`}
                      maxLength={20}
                      inputMode="numeric"
                      placeholder="PIN"
                      value={row.pin}
                      onChange={(event) => edit(row.key, { pin: event.target.value })}
                      className="input code min-w-0 flex-1"
                    />
                    <button
                      type="button"
                      aria-label={`Retirer le profil ${row.profile}`}
                      disabled={!!row.taken || rows.length === 1}
                      onClick={() => setRows(rows.filter(({ key }) => key !== row.key))}
                      className="grid size-11 flex-none place-items-center rounded-[3px] hover:bg-black/10 disabled:opacity-25"
                    >
                      <Cross size={16} />
                    </button>
                  </div>
                  {row.taken && <p className="field-hint">Utilisé par {row.taken}</p>}
                </li>
              ))}
            </ul>
            {rows.length < 12 && (
              <button
                type="button"
                className="link tap mt-1"
                onClick={() => setRows([...rows, emptyRow(String(rows.length + 1))])}
              >
                Ajouter un profil
              </button>
            )}
          </fieldset>
          <label className="field sm:col-span-2">
            <span className="field-label">Consigne pour les clients (facultatif)</span>
            <textarea
              name="instructions"
              rows={2}
              maxLength={1000}
              placeholder="N’ouvrez que votre profil."
              defaultValue={detail?.instructions}
              className="input"
            />
          </label>
          <label className="field">
            <span className="field-label">À payer le (facultatif)</span>
            <input
              name="renewsAt"
              type="date"
              defaultValue={detail?.renewsAt?.slice(0, 10)}
              className="input"
            />
            <span className="field-hint">Un rappel vous arrive trois jours avant.</span>
          </label>
        </fieldset>
        <FormNote error={error} />
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
          <button className="btn grow sm:grow-0" disabled={busy} aria-busy={busy}>
            Enregistrer
          </button>
          {detail && !rows.some(({ taken }) => taken) && (
            <Remove
              asking={asking}
              onAsk={setAsking}
              label="Retirer ce compte"
              onRemove={async () => {
                await seller(`/stock/${detail.id}`, 'DELETE');
                refreshSeller();
                onDone();
              }}
            />
          )}
        </div>
      </div>
    </form>
  );
}

/** Suppression en deux temps, avec l'erreur éventuelle à côté. */
export function Remove({
  asking,
  onAsk,
  onRemove,
  label,
}: {
  asking: boolean;
  onAsk: (asking: boolean) => void;
  onRemove: () => Promise<void>;
  label: string;
}) {
  const [error, setError] = useState('');
  if (!asking) {
    return (
      <button type="button" className="link tap" onClick={() => onAsk(true)}>
        {label}
      </button>
    );
  }
  return (
    <span className="flex flex-wrap items-center gap-x-5">
      <span role={error ? 'alert' : undefined}>{error || 'Pour de bon\u00a0?'}</span>
      <button
        type="button"
        className="link tap text-stamp"
        onClick={async () => {
          try {
            await onRemove();
          } catch (reason) {
            setError(errorText(reason));
          }
        }}
      >
        Oui, retirer
      </button>
      <button type="button" className="link tap" onClick={() => onAsk(false)}>
        Non
      </button>
    </span>
  );
}
