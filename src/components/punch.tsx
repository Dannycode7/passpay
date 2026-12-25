import { daysBetween, daysLeft, formatDay, plural } from '@/lib/format';

/** Jours restants, comme une carte poinçonnée un trou par jour. */
export function Punch({
  from,
  to,
  className = '',
}: {
  from: string;
  to: string;
  className?: string;
}) {
  const left = daysLeft(to);
  const over = left < 0;
  const total = Math.max(left, daysBetween(from, to), 1);
  // Un trou par jour, puis par groupe de jours pour les longues durées.
  const holes = Math.min(30, total);
  const past = over ? holes : Math.floor(((total - left) / total) * holes);
  return (
    <div className={className}>
      <p className="flex flex-wrap items-baseline justify-between gap-x-4">
        <strong className="text-2xl tracking-[-0.03em] [font-stretch:118%]">
          {over
            ? 'Terminé'
            : left
              ? plural(left, 'jour restant', 'jours restants')
              : 'Dernier jour'}
        </strong>
        <span className="text-[0.9375rem] text-soft">
          {over
            ? `depuis le ${formatDay(to)}`
            : left
              ? `jusqu’au ${formatDay(to)}`
              : 'valable jusqu’à ce soir'}
        </span>
      </p>
      <div className="punch mt-3" aria-hidden>
        {Array.from({ length: holes }, (_, i) => (
          <i key={i} data-past={i < past || undefined} />
        ))}
      </div>
    </div>
  );
}
