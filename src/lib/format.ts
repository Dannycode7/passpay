const TIME_ZONE = 'Africa/Kinshasa';
const money = new Intl.NumberFormat('fr-FR', {
  style: 'currency',
  currency: 'USD',
  currencyDisplay: 'narrowSymbol',
});
const count = new Intl.NumberFormat('fr-FR');
const day = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeZone: TIME_ZONE });
const shortDay = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'short',
  timeZone: TIME_ZONE,
});
const moment = new Intl.DateTimeFormat('fr-FR', {
  dateStyle: 'short',
  timeStyle: 'short',
  timeZone: TIME_ZONE,
});

export const DAY = 86_400_000;
/** Numéro du jour à Kinshasa, toujours une heure après l'heure universelle. */
const dayNumber = (time: number) => Math.floor((time + 3_600_000) / DAY);

export const formatPrice = (cents: number) => money.format(cents / 100);
export const formatCount = (value: number) => count.format(value);
/** « 25 décembre 2026 », qui ne se coupe pas en fin de ligne. */
export const formatDay = (date: string) =>
  day.format(new Date(date)).replace(/ /g, '\u00a0');
export const formatShortDay = (date: string) => shortDay.format(new Date(date));
export const formatMoment = (date: string) => moment.format(new Date(date));

/** Prix en francs congolais, arrondi à la centaine supérieure. */
export const formatFrancs = (cents: number, rate: number) =>
  `${count.format(Math.ceil((cents * rate) / 10_000) * 100)} FC`;

export function formatDuration(days: number) {
  if (days % 365 === 0) return days === 365 ? '1 an' : `${days / 365} ans`;
  if (days % 30 === 0) return `${days / 30} mois`;
  return plural(days, 'jour');
}

export const plural = (value: number, word: string, many = `${word}s`) =>
  `${count.format(value)} ${value > 1 ? many : word}`;

export const daysBetween = (from: string, to: string) =>
  dayNumber(new Date(to).getTime()) - dayNumber(new Date(from).getTime());

/** Jours après aujourd'hui : 0 le dernier jour, négatif une fois terminé. */
export function daysLeft(expiresAt: string, now = Date.now()) {
  const end = new Date(expiresAt).getTime();
  return end > now ? dayNumber(end) - dayNumber(now) : -1;
}

export const countdown = (left: number) => (left ? plural(left, 'jour') : 'Dernier jour');

/** Un numéro tel qu'on le tape : chiffres, espaces, points, tirets, parenthèses. */
export const PHONE_PATTERN = String.raw`[0-9+ .\-\(\)]{9,20}`;

/** 243853387189 → +243 853 387 189 */
export function formatPhone(digits: string) {
  const local = digits.match(/^243(\d{3})(\d{3})(\d{3})$/);
  return local ? `+243 ${local.slice(1).join(' ')}` : `+${digits}`;
}

export const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? '';

/** « 1 mois » reste sur une seule ligne. */
export const keepUnits = (text: string) => text.replace(/(\d) /g, '$1\u00a0');
