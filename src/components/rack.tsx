'use client';

import Link from 'next/link';
import { startTransition, useState, ViewTransition } from 'react';
import { formatPrice, keepUnits } from '@/lib/format';
import { CATEGORIES, type Category, type Service } from '@/lib/types';
import { Pass } from './pass';

const lowest = ({ plans }: Service) =>
  Math.min(...plans.map(({ priceCents }) => priceCents));

/** Le présentoir : chaque pass pend à un crochet. */
export function Rack({ services }: { services: Service[] }) {
  return (
    <ul className="rack">
      {services.map((service) => (
        <ViewTransition key={service.slug}>
          <li>
            <span className="hook" />
            <Link href={`/abonnement/${service.slug}`} className="rack-pass">
              <ViewTransition name={`pass-${service.slug}`} share="pass" default="none">
                <Pass name={service.name} look={service} as="h3">
                  <div className="pass-row">
                    <span>{service.plans.length > 1 ? 'dès' : keepUnits(service.plans[0].name)}</span>
                    <span className="pass-price">{formatPrice(lowest(service))}</span>
                  </div>
                </Pass>
              </ViewTransition>
            </Link>
          </li>
        </ViewTransition>
      ))}
    </ul>
  );
}

const plain = (text: string) =>
  text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

export function Storefront({ services }: { services: Service[] }) {
  const [category, setCategory] = useState<Category | null>(null);
  const [search, setSearch] = useState('');
  const categories = (Object.keys(CATEGORIES) as Category[]).filter((key) =>
    services.some((service) => service.category === key),
  );
  const shown = services.filter(
    (service) =>
      (!category || service.category === category) &&
      plain(service.name).includes(plain(search.trim())),
  );
  const choices: [Category | null, string][] = [
    [null, 'Tout'],
    ...categories.map((key): [Category, string] => [key, CATEGORIES[key]]),
  ];

  return (
    <section id="abonnements" className="scroll-mt-4 pt-10 lg:pt-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-x-10 gap-y-3 sm:mb-8">
        <h2 className="display title">Décrochez le vôtre</h2>
        {categories.length > 1 && (
          <div
            role="group"
            aria-label="Filtrer par genre"
            className="-mx-(--gap) flex max-w-[100vw] snap-x scroll-px-(--gap) gap-x-6 overflow-x-auto px-(--gap) [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0"
          >
            {choices.map(([key, label]) => (
              <button
                key={label}
                type="button"
                aria-pressed={category === key}
                onClick={() => startTransition(() => setCategory(key))}
                className="tap flex-none snap-start border-b-[3px] border-transparent text-lg font-medium whitespace-nowrap aria-pressed:border-ink aria-pressed:font-bold"
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>
      {services.length > 12 && (
        <label className="mb-8 block max-w-md">
          <span className="field-label">Chercher un abonnement</span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="input border-ink text-ink"
          />
        </label>
      )}
      {shown.length ? (
        <Rack services={shown} />
      ) : (
        <p className="border-t-[7px] border-(--rod) pt-8 text-lg">
          Aucun pass à ce nom pour l’instant.
        </p>
      )}
    </section>
  );
}
