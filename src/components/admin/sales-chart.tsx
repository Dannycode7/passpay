'use client';

import { useState } from 'react';
import type { Sale } from '@/lib/admin';
import { DAY, formatPrice, formatShortDay, plural } from '@/lib/format';

const WEEKS = 12;
const WEEK = 7 * DAY;
const KINSHASA = 3_600_000;

/** Ventes par semaine, du lundi au dimanche, à l'heure de Kinshasa. */
function byWeek(sales: Sale[], now: number) {
  const today = Math.floor((now + KINSHASA) / DAY) * DAY;
  const monday = today - ((new Date(today).getUTCDay() + 6) % 7) * DAY - KINSHASA;
  return Array.from({ length: WEEKS }, (_, i) => {
    const start = monday - (WEEKS - 1 - i) * WEEK;
    const week = sales.filter(({ deliveredAt }) => {
      const at = new Date(deliveredAt).getTime();
      return at >= start && at < start + WEEK;
    });
    return {
      day: formatShortDay(new Date(start).toISOString()),
      count: week.length,
      cents: week.reduce((sum, { priceCents }) => sum + priceCents, 0),
    };
  });
}

/** Graduations rondes : 5, 10, 20, 50, 100… */
function scale(highest: number) {
  const dollars = Math.max(1, highest / 100);
  const power = 10 ** Math.floor(Math.log10(dollars / 2));
  const step = [1, 2, 5, 10].map((n) => n * power).find((n) => dollars / n <= 3) ?? 10 * power;
  const unit = Math.max(1, step);
  return Array.from({ length: Math.ceil(dollars / unit) + 1 }, (_, i) => i * unit * 100);
}

const round = (cents: number) => formatPrice(cents).replace(',00', '');

export function SalesChart({ sales, now }: { sales: Sale[]; now: number }) {
  const [at, setAt] = useState<number | null>(null);
  const weeks = byWeek(sales, now);
  const ticks = scale(Math.max(...weeks.map(({ cents }) => cents)));
  const top = ticks.at(-1)!;
  const best = weeks.reduce((a, week, i) => (week.cents > weeks[a].cents ? i : a), 0);
  const shown = at === null ? null : weeks[at];

  return (
    <figure>
      <figcaption className="text-lg font-bold">Ventes par semaine</figcaption>
      <div className="sales" aria-hidden onPointerLeave={() => setAt(null)}>
        {ticks.map((tick) => (
          <div key={tick} className="sales-tick" style={{ bottom: `${(tick / top) * 100}%` }}>
            <span>{round(tick)}</span>
          </div>
        ))}
        <div className="sales-bars">
          {weeks.map((week, i) => (
            <div
              key={week.day}
              className="sales-slot"
              data-on={at === i || undefined}
              onPointerEnter={() => setAt(i)}
              onPointerDown={() => setAt(i)}
            >
              {i === best && week.cents > 0 && at === null && (
                <span className="sales-best" style={{ bottom: `${(week.cents / top) * 100}%` }}>
                  {round(week.cents)}
                </span>
              )}
              <span className="sales-bar" style={{ height: `${(week.cents / top) * 100}%` }} />
              {(i % 3 === 2 || i === WEEKS - 1) && <span className="sales-day">{week.day}</span>}
            </div>
          ))}
        </div>
        {shown && (
          <p className="sales-tip" style={{ left: `clamp(4.5rem, ${((at! + 0.5) / WEEKS) * 100}%, 100% - 4.5rem)` }}>
            <b>{formatPrice(shown.cents)}</b>
            {plural(shown.count, 'pass', 'pass')}, semaine du {shown.day}
          </p>
        )}
      </div>
      <details className="mt-10">
        <summary className="link tap list-none">Voir les chiffres</summary>
        <table className="mt-2 w-full max-w-md text-left tabular-nums">
          <thead>
            <tr className="border-b-2 border-ink">
              <th className="py-1.5 font-semibold">Semaine du</th>
              <th className="py-1.5 text-right font-semibold">Pass</th>
              <th className="py-1.5 text-right font-semibold">Ventes</th>
            </tr>
          </thead>
          <tbody>
            {weeks.toReversed().map((week) => (
              <tr key={week.day} className="border-b border-ink/15">
                <td className="py-1.5">{week.day}</td>
                <td className="py-1.5 text-right">{week.count}</td>
                <td className="py-1.5 text-right">{formatPrice(week.cents)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
