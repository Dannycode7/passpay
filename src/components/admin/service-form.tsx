'use client';

import { useState } from 'react';
import { refreshSeller, seller, type SellerPlan, type SellerService } from '@/lib/admin';
import { drawMotif, type Motif, MOTIF_NAMES, motifOf } from '@/lib/art';
import { formatDuration, formatPrice, keepUnits } from '@/lib/format';
import { CATEGORIES, type Category } from '@/lib/types';
import { useForm } from '@/lib/use-form';
import { FormNote } from '../form-note';
import { Cross } from '../icons';
import { inkStyle, Pass } from '../pass';
import { Remove } from './stock';

const COLORS = [
  '#d8151c',
  '#0d7a3e',
  '#6b2be2',
  '#151f63',
  '#0b6fd6',
  '#a9e2cf',
  '#ffb3c1',
  '#ff8a3d',
  '#e9d5ff',
  '#17130a',
];
const DURATIONS = [7, 15, 30, 60, 90, 180, 365];

type PlanRow = {
  key: number;
  id?: string;
  name: string;
  price: string;
  days: number;
  features: string;
  isActive: boolean;
};
let nextKey = 0;
const toRow = (plan?: SellerPlan): PlanRow => ({
  key: nextKey++,
  id: plan?.id,
  name: plan?.name ?? '',
  price: plan ? (plan.priceCents / 100).toFixed(2).replace('.', ',') : '',
  days: plan?.durationDays ?? 30,
  features: plan?.features.join('\n') ?? '',
  isActive: plan?.isActive ?? true,
});
const cents = (price: string) => Math.round(Number(price.replace(',', '.').replace(/\s/g, '')) * 100);

/** Composer un pass : le dessin se met à jour pendant qu'on remplit la fiche. */
export function ServiceForm({
  service,
  onDone,
}: {
  service: SellerService | null;
  onDone: () => void;
}) {
  const [name, setName] = useState(service?.name ?? '');
  const [category, setCategory] = useState<Category>(service?.category ?? 'STREAMING');
  const [color, setColor] = useState(service?.color ?? '#d8151c');
  const [motif, setMotif] = useState<string>(service?.motif ?? '');
  const [plans, setPlans] = useState(() => service?.plans.map(toRow) ?? [toRow()]);
  const [asking, setAsking] = useState(false);
  const shownMotif = motifOf(motif, category, name || 'Votre pass');
  const first = plans.find(({ isActive }) => isActive) ?? plans[0];
  const edit = (key: number, change: Partial<PlanRow>) =>
    setPlans(plans.map((plan) => (plan.key === key ? { ...plan, ...change } : plan)));

  const { busy, error, submit } = useForm(async (form) => {
    const data = {
      name: name.trim(),
      category,
      description: String(form.get('description')).trim(),
      color,
      motif: shownMotif,
      isActive: form.get('isActive') === 'on',
      plans: plans.map((plan) => ({
        id: plan.id,
        name: plan.name.trim(),
        features: plan.features
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean),
        priceCents: cents(plan.price),
        durationDays: plan.days,
        isActive: plan.isActive,
      })),
    };
    if (service) await seller(`/services/${service.id}`, 'PATCH', data);
    else await seller('/services', 'POST', data);
    refreshSeller();
    onDone();
  });

  return (
    <form
      onSubmit={submit}
      className="grid items-start gap-x-10 gap-y-6 md:grid-cols-[minmax(0,17rem)_minmax(0,1fr)]"
    >
      <div className="mx-auto w-[min(60vw,14rem)] md:sticky md:top-0 md:w-full">
        <Pass name={name || 'Votre pass'} look={{ slug: '', color, motif: shownMotif, category }}>
          <div className="pass-row">
            <span>{keepUnits(first.name || 'Formule')}</span>
            <span className="pass-price">
              {cents(first.price) > 0 ? formatPrice(cents(first.price)) : '0 $'}
            </span>
          </div>
        </Pass>
      </div>

      <div className="pad-host">
        <div className="paper pad">
          <h2 className="pad-title">{service ? 'Modifier le pass' : 'Nouveau pass'}</h2>
          <fieldset disabled={busy} className="mt-5 grid gap-6">
            <label className="field">
              <span className="field-label">Nom</span>
              <input
                required
                minLength={2}
                maxLength={60}
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="input"
              />
            </label>
            <label className="field">
              <span className="field-label">Description courte</span>
              <textarea
                name="description"
                required
                minLength={2}
                maxLength={300}
                rows={2}
                defaultValue={service?.description}
                className="input"
              />
            </label>
            <label className="field max-w-xs">
              <span className="field-label">Genre</span>
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value as Category)}
                className="input"
              >
                {(Object.keys(CATEGORIES) as Category[]).map((key) => (
                  <option key={key} value={key}>
                    {CATEGORIES[key]}
                  </option>
                ))}
              </select>
            </label>

            <fieldset>
              <legend className="field-label">Couleur</legend>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {COLORS.map((value) => (
                  <label key={value} className="swatch" style={{ background: value }}>
                    <input
                      type="radio"
                      name="color"
                      className="sr-only"
                      checked={color === value}
                      onChange={() => setColor(value)}
                    />
                    <span className="sr-only">Couleur {value}</span>
                  </label>
                ))}
                <label className="flex min-h-11 items-center gap-2 pl-2 font-semibold">
                  <input
                    type="color"
                    value={color}
                    onChange={(event) => setColor(event.target.value)}
                    className="h-11 w-14 cursor-pointer border-0 bg-transparent p-0"
                  />
                  Une autre
                </label>
              </div>
            </fieldset>

            <fieldset>
              <legend className="field-label">Motif</legend>
              <div className="mt-2 grid grid-cols-[repeat(auto-fill,minmax(5.25rem,1fr))] gap-2">
                {(Object.keys(MOTIF_NAMES) as Motif[]).map((key) => (
                  <label key={key} className="motif" style={inkStyle(color)}>
                    <input
                      type="radio"
                      name="motif"
                      className="sr-only"
                      checked={shownMotif === key}
                      onChange={() => setMotif(key)}
                    />
                    <svg
                      viewBox="0 0 300 250"
                      aria-hidden
                      dangerouslySetInnerHTML={{ __html: drawMotif(key) }}
                    />
                    <span className="sr-only">{MOTIF_NAMES[key]}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="field-label">Formules</legend>
              <ul>
                {plans.map((plan, i) => (
                  <li key={plan.key} className="border-b-[3px] border-[#17130a] py-4">
                    <div className="flex items-start gap-3">
                      <label className="field min-w-0 flex-1">
                        <span className="field-hint">Nom de la formule</span>
                        <input
                          required
                          minLength={2}
                          maxLength={80}
                          placeholder="Profil personnel, 1 mois"
                          value={plan.name}
                          onChange={(event) => edit(plan.key, { name: event.target.value })}
                          className="input"
                        />
                      </label>
                      <button
                        type="button"
                        aria-label={`Retirer la formule ${plan.name || i + 1}`}
                        disabled={plans.length === 1}
                        onClick={() => setPlans(plans.filter(({ key }) => key !== plan.key))}
                        className="grid size-11 flex-none place-items-center rounded-[3px] hover:bg-black/10 disabled:opacity-25"
                      >
                        <Cross size={16} />
                      </button>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-x-5">
                      <label className="field">
                        <span className="field-hint">Prix en dollars</span>
                        <input
                          required
                          inputMode="decimal"
                          pattern="\d{1,5}([.,]\d{1,2})?"
                          title="Un montant, par exemple 4,99"
                          placeholder="4,99"
                          value={plan.price}
                          onChange={(event) => edit(plan.key, { price: event.target.value })}
                          className="input"
                        />
                      </label>
                      <label className="field">
                        <span className="field-hint">Durée</span>
                        <select
                          value={plan.days}
                          onChange={(event) => edit(plan.key, { days: +event.target.value })}
                          className="input"
                        >
                          {[...new Set([...DURATIONS, plan.days])]
                            .sort((a, b) => a - b)
                            .map((days) => (
                              <option key={days} value={days}>
                                {formatDuration(days)}
                              </option>
                            ))}
                        </select>
                      </label>
                    </div>
                    <label className="field mt-3">
                      <span className="field-hint">Ce qui est compris, une ligne par point</span>
                      <textarea
                        rows={2}
                        value={plan.features}
                        onChange={(event) => edit(plan.key, { features: event.target.value })}
                        className="input"
                      />
                    </label>
                    <label className="choice mt-1 border-0">
                      <input
                        type="checkbox"
                        checked={plan.isActive}
                        onChange={(event) => edit(plan.key, { isActive: event.target.checked })}
                      />
                      En vente
                    </label>
                  </li>
                ))}
              </ul>
              {plans.length < 12 && (
                <button
                  type="button"
                  className="link tap mt-2"
                  onClick={() => setPlans([...plans, toRow()])}
                >
                  Ajouter une formule
                </button>
              )}
            </fieldset>
            <label className="choice border-0">
              <input type="checkbox" name="isActive" defaultChecked={service?.isActive ?? true} />
              <span>
                <b>Visible dans la boutique</b>
              </span>
            </label>
          </fieldset>
          <FormNote error={error} />
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
            <button className="btn grow sm:grow-0" disabled={busy} aria-busy={busy}>
              Enregistrer
            </button>
            {service && (
              <Remove
                asking={asking}
                onAsk={setAsking}
                label="Supprimer ce pass"
                onRemove={async () => {
                  await seller(`/services/${service.id}`, 'DELETE');
                  refreshSeller();
                  onDone();
                }}
              />
            )}
          </div>
        </div>
      </div>
    </form>
  );
}
