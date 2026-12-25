import { DAY, daysLeft, formatDay, plural } from '@/lib/format';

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
  const total = Math.max(
    left,
    Math.round((new Date(to).getTime() - new Date(from).getTime()) / DAY),
    1,
  );
  // Un trou par jour, puis par groupe de jours pour les longues durées.
  const holes = Math.min(30, total);
  const past = Math.min(holes, Math.floor(((total - left) / total) * holes));
  return (
    <div className={className}>
      <p className="flex flex-wrap items-baseline justify-between gap-x-4">
        <strong className="text-2xl tracking-[-0.03em] [font-stretch:118%]">
          {left ? plural(left, 'jour restant', 'jours restants') : 'Terminé'}
        </strong>
        <span className="text-[0.9375rem] text-soft">
          {left ? 'jusqu’au' : 'depuis le'} {formatDay(to)}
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
