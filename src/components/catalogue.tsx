'use client';

import Link from 'next/link';
import { useState } from 'react';
import { formatDuration, formatPrice } from '@/lib/format';
import { CATEGORIES, type Category, type Service } from '@/lib/types';

const normalize = (text: string) =>
  text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

export function Catalogue({ services }: { services: Service[] }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<Category | null>(null);
  const categories = (Object.keys(CATEGORIES) as Category[]).filter((c) =>
    services.some((s) => s.category === c),
  );
  const shown = services.filter(
    (s) =>
      (!category || s.category === category) &&
      normalize(`${s.name} ${s.description}`).includes(normalize(query.trim())),
  );

  return (
    <>
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Catégories">
          {[null, ...categories].map((c) => (
            <button
              key={c ?? 'tout'}
              type="button"
              aria-pressed={category === c}
              onClick={() => setCategory(c)}
              className="min-h-11 rounded-lg border border-line bg-card px-4 font-medium transition-colors hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white"
            >
              {c ? CATEGORIES[c] : 'Tout'}
            </button>
          ))}
        </div>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Chercher un abonnement"
          aria-label="Chercher un abonnement"
          className="field md:w-72"
        />
      </div>

      <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((service) => {
          const cheapest = service.plans.reduce((a, b) => (a.priceCents <= b.priceCents ? a : b));
          return (
            <li key={service.slug}>
              <Link
                href={`/abonnement/${service.slug}`}
                className="pass group flex h-full flex-col rounded-2xl bg-card"
                style={{ '--stub': '96px' } as React.CSSProperties}
              >
                <span
                  className="flex h-24 items-center rounded-t-2xl px-6 text-2xl font-bold tracking-tight text-white"
                  style={{ background: service.color }}
                >
                  {service.name}
                </span>
                <span className="flex flex-1 flex-col border-t-2 border-dashed border-line p-6">
                  <span className="flex-1 text-soft">{service.description}</span>
                  <span className="mt-5 flex items-end justify-between gap-3">
                    <span>
                      <span className="block text-sm text-soft">
                        {service.plans.length > 1 ? 'Dès' : formatDuration(cheapest.durationDays)}
                      </span>
                      <span className="text-2xl font-bold tabular-nums">
                        {formatPrice(cheapest.priceCents)}
                      </span>
                    </span>
                    <span className="font-semibold text-brand underline-offset-4 group-hover:underline">
                      Choisir
                    </span>
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      {shown.length === 0 && (
        <div className="panel mt-6 p-8 text-center">
          <p>Aucun abonnement ne correspond à votre recherche.</p>
          <button
            type="button"
            className="btn-quiet mt-4"
            onClick={() => {
              setQuery('');
              setCategory(null);
            }}
          >
            Tout afficher
          </button>
        </div>
      )}
    </>
  );
}
