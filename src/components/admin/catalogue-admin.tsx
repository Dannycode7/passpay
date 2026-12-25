'use client';

import { useEffect, useState } from 'react';
import { adminRequest } from '@/lib/admin';
import { formatPrice } from '@/lib/format';
import { type AdminPlan, type AdminService, CATEGORIES, type Category } from '@/lib/types';

type DraftPlan = Omit<AdminPlan, 'priceCents' | 'durationDays' | 'features'> & {
  key: string;
  price: string;
  days: string;
  features: string;
};
type Draft = Omit<AdminService, 'id' | 'slug' | 'plans'> & { id?: string; plans: DraftPlan[] };

const newPlan = (): DraftPlan => ({
  key: crypto.randomUUID(),
  name: '1 mois',
  price: '',
  days: '30',
  features: '',
  isActive: true,
});

const toDraft = (service: AdminService): Draft => ({
  ...service,
  plans: service.plans.map((plan) => ({
    ...plan,
    key: plan.id ?? crypto.randomUUID(),
    price: (plan.priceCents / 100).toFixed(2).replace('.', ','),
    days: String(plan.durationDays),
    features: plan.features.join('\n'),
  })),
});

const toBody = (draft: Draft) => ({
  name: draft.name.trim(),
  category: draft.category,
  description: draft.description.trim(),
  color: draft.color,
  isActive: draft.isActive,
  plans: draft.plans.map((plan) => ({
    id: plan.id,
    name: plan.name.trim(),
    priceCents: Math.round(Number(plan.price.replace(',', '.')) * 100),
    durationDays: Number(plan.days),
    features: plan.features.split('\n').map((f) => f.trim()).filter(Boolean),
    isActive: plan.isActive,
  })),
});

export function CatalogueAdmin() {
  const [services, setServices] = useState<AdminService[] | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    adminRequest<AdminService[]>('/services').then(setServices, (e: Error) => setError(e.message));
  }, []);

  async function run(action: () => Promise<unknown>, done: string) {
    setBusy(true);
    setError('');
    try {
      await action();
      setServices(await adminRequest<AdminService[]>('/services'));
      setDraft(null);
      setNotice(`${done} Le site se met à jour en une minute environ.`);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const alert = error && (
    <p role="alert" className="mt-4 rounded-lg bg-bad-tint px-4 py-3 text-bad">
      {error}
    </p>
  );

  if (draft) {
    const set = (patch: Partial<Draft>) => setDraft({ ...draft, ...patch });
    const setPlan = (key: string, patch: Partial<DraftPlan>) =>
      set({ plans: draft.plans.map((p) => (p.key === key ? { ...p, ...patch } : p)) });
    return (
      <form
        className="mx-auto max-w-3xl"
        onSubmit={(event) => {
          event.preventDefault();
          void run(
            () =>
              draft.id
                ? adminRequest(`/services/${draft.id}`, 'PATCH', toBody(draft))
                : adminRequest('/services', 'POST', toBody(draft)),
            'Abonnement enregistré.',
          );
        }}
      >
        <h1 className="text-3xl font-bold">{draft.id ? draft.name : 'Nouvel abonnement'}</h1>
        <div className="panel mt-6 grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
          <label className="block">
            <span className="mb-1.5 block font-medium">Nom</span>
            <input required minLength={2} maxLength={60} className="field" value={draft.name} onChange={(e) => set({ name: e.target.value })} />
          </label>
          <label className="block">
            <span className="mb-1.5 block font-medium">Catégorie</span>
            <select className="field" value={draft.category} onChange={(e) => set({ category: e.target.value as Category })}>
              {Object.entries(CATEGORIES).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="block sm:col-span-2">
            <span className="mb-1.5 block font-medium">Description</span>
            <textarea required minLength={2} maxLength={300} rows={2} className="field" value={draft.description} onChange={(e) => set({ description: e.target.value })} />
          </label>
          <label className="flex items-center gap-3 font-medium">
            <input type="color" className="h-11 w-16 rounded border border-line" value={draft.color} onChange={(e) => set({ color: e.target.value })} />
            Couleur du pass
          </label>
          <label className="flex min-h-11 items-center gap-3 font-medium">
            <input type="checkbox" className="size-5 accent-brand" checked={draft.isActive} onChange={(e) => set({ isActive: e.target.checked })} />
            En vente sur le site
          </label>
        </div>

        <h2 className="mt-8 text-xl font-semibold">Formules</h2>
        {draft.plans.map((plan) => (
          <fieldset key={plan.key} className="panel mt-3 grid min-w-0 gap-4 p-5 sm:grid-cols-4 sm:p-6">
            <label className="block sm:col-span-2">
              <span className="mb-1.5 block font-medium">Nom</span>
              <input required minLength={2} maxLength={80} className="field" value={plan.name} onChange={(e) => setPlan(plan.key, { name: e.target.value })} />
            </label>
            <label className="block">
              <span className="mb-1.5 block font-medium">Prix en $</span>
              <input required inputMode="decimal" pattern="\d{1,4}([.,]\d{1,2})?" title="Par exemple 4,99" className="field" value={plan.price} onChange={(e) => setPlan(plan.key, { price: e.target.value })} />
            </label>
            <label className="block">
              <span className="mb-1.5 block font-medium">Durée en jours</span>
              <input required type="number" min={1} max={3650} className="field" value={plan.days} onChange={(e) => setPlan(plan.key, { days: e.target.value })} />
            </label>
            <label className="block sm:col-span-4">
              <span className="mb-1.5 block font-medium">Avantages, un par ligne</span>
              <textarea rows={3} className="field" value={plan.features} onChange={(e) => setPlan(plan.key, { features: e.target.value })} />
            </label>
            <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-4">
              <label className="flex min-h-11 items-center gap-3 font-medium">
                <input type="checkbox" className="size-5 accent-brand" checked={plan.isActive} onChange={(e) => setPlan(plan.key, { isActive: e.target.checked })} />
                En vente
              </label>
              {draft.plans.length > 1 && (
                <button type="button" className="btn-quiet text-bad" onClick={() => set({ plans: draft.plans.filter((p) => p.key !== plan.key) })}>
                  Retirer la formule
                </button>
              )}
            </div>
          </fieldset>
        ))}
        <button type="button" className="btn-quiet mt-3" onClick={() => set({ plans: [...draft.plans, newPlan()] })}>
          Ajouter une formule
        </button>

        {alert}
        <div className="mt-8 flex flex-wrap gap-3 border-t border-line pt-6">
          <button type="submit" disabled={busy} className="btn">
            {busy ? 'Enregistrement…' : 'Enregistrer'}
          </button>
          <button type="button" className="btn-quiet" onClick={() => setDraft(null)}>
            Fermer sans enregistrer
          </button>
          {draft.id && (
            <button
              type="button"
              disabled={busy}
              className="btn-quiet text-bad sm:ml-auto"
              onClick={() => {
                if (window.confirm(`Supprimer « ${draft.name} » du catalogue ? Les commandes passées sont conservées.`)) {
                  void run(() => adminRequest(`/services/${draft.id}`, 'DELETE'), 'Abonnement supprimé.');
                }
              }}
            >
              Supprimer
            </button>
          )}
        </div>
      </form>
    );
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Catalogue</h1>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setNotice('');
            setDraft({ name: '', category: 'STREAMING', description: '', color: '#2440d8', isActive: true, plans: [newPlan()] });
          }}
        >
          Ajouter un abonnement
        </button>
      </div>
      {alert}
      {notice && (
        <p role="status" className="mt-4 rounded-lg bg-ok-tint px-4 py-3 text-ok">
          {notice}
        </p>
      )}
      {!services && !error && <p className="py-16 text-center text-soft">Chargement du catalogue…</p>}
      {services && (
        <ul className="panel mt-6 divide-y divide-line">
          {services.map((service) => (
            <li key={service.id} className="flex items-center gap-4 p-4 sm:px-5">
              <span className="size-10 shrink-0 rounded-lg" style={{ background: service.color }} aria-hidden="true" />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">
                  {service.name}
                  {!service.isActive && <span className="font-normal text-soft"> (caché)</span>}
                </span>
                <span className="block text-[15px] text-soft">
                  {service.plans.map((p) => `${p.name} : ${formatPrice(p.priceCents)}`).join(' · ')}
                </span>
              </span>
              <button
                type="button"
                className="btn-quiet"
                aria-label={`Modifier ${service.name}`}
                onClick={() => {
                  setNotice('');
                  setDraft(toDraft(service));
                }}
              >
                Modifier
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
