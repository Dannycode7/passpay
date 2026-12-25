'use client';

import Link from 'next/link';
import { useState } from 'react';
import { fitLine } from '@/lib/fit';
import { formatFrancs, formatPrice, keepUnits } from '@/lib/format';
import type { Service, Shop } from '@/lib/types';
import { Chevron } from './icons';
import { Pass, Strap } from './pass';

function Pick({
  label,
  size,
  value,
  options,
  onChange,
}: {
  label: string;
  size: number;
  value: number;
  options: string[];
  onChange: (index: number) => void;
}) {
  // La ligne laisse la place du chevron, à droite.
  const fit = fitLine(options[value], size, 90);
  return (
    <label className="pick">
      <span
        aria-hidden
        style={{ fontSize: `${fit.size}cqw`, fontStretch: `${fit.stretch}%` }}
      >
        {options[value]}
      </span>
      <Chevron />
      <span className="sr-only">{label}</span>
      <select value={value} onChange={(event) => onChange(+event.target.value)}>
        {options.map((option, i) => (
          <option key={i} value={i}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

/** L'accueil est une phrase à compléter : le pass change avec elle. */
export function Composer({ services, shop }: { services: Service[]; shop: Shop }) {
  const [at, setAt] = useState(0);
  const [planAt, setPlanAt] = useState(0);
  const service = services[at];
  const plan = service.plans[planAt];
  const price = formatPrice(plan.priceCents);

  return (
    <section className="grid items-center gap-x-[clamp(1.5rem,6vw,6rem)] gap-y-6 md:grid-cols-[minmax(0,1.3fr)_minmax(9rem,1fr)] lg:min-h-[min(43rem,80svh)]">
      <div className="hang mx-auto -mt-16 w-[min(64vw,17rem,36svh)] min-w-[9rem] md:order-2 md:w-[min(100%,24rem,46svh)] md:self-start lg:-mt-[4.5rem]">
        <div className="swing" key={service.slug}>
          <Strap />
          <Pass name={service.name} look={service}>
            <div className="pass-row">
              <span>{keepUnits(plan.name)}</span>
              <span className="pass-price">{price}</span>
            </div>
          </Pass>
        </div>
      </div>

      <div className="composer">
        <h1 className="sr-only">PassPay, des abonnements prêts à l’emploi</h1>
        <p className="composer-start">Je veux</p>
        <Pick
          label="Abonnement"
          size={13.2}
          value={at}
          options={services.map(({ name }) => name)}
          onChange={(index) => {
            setAt(index);
            setPlanAt(0);
          }}
        />
        <Pick
          label="Formule"
          size={7.6}
          value={planAt}
          options={service.plans.map(({ name }) => name)}
          onChange={setPlanAt}
        />
        <div className="mt-[clamp(1.1rem,5cqw,2.4rem)] flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
          <p className="composer-price" aria-live="polite">
            {price}
            {shop.cdfRate && (
              <span className="mt-2 block text-[1.0625rem] font-normal tracking-normal [font-stretch:100%]">
                environ {formatFrancs(plan.priceCents, shop.cdfRate)}
              </span>
            )}
          </p>
          <Link
            href={`/abonnement/${service.slug}?formule=${planAt + 1}`}
            className="btn min-h-[clamp(3.5rem,11cqw,4.5rem)] grow px-[clamp(1.1rem,4cqw,2.2rem)] text-[clamp(1.0625rem,3cqw,1.375rem)] sm:grow-0"
          >
            Commander ce pass
          </Link>
        </div>
      </div>
    </section>
  );
}
