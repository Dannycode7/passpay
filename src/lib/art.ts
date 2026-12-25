import type { Category } from './types';

// --- Encres : trois tons tirés de la couleur choisie par le vendeur, en OKLCH ---

type Lch = { l: number; c: number; h: number };
export type Inks = { on: string; a: string; b: string; c: string };

const toLinear = (v: number) =>
  v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
const toGamma = (v: number) =>
  v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;

function toLch(hex: string): Lch {
  const [r, g, b] = [1, 3, 5].map((i) =>
    toLinear(parseInt(hex.slice(i, i + 2), 16) / 255),
  );
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return {
    l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    c: Math.hypot(A, B),
    h: Math.atan2(B, A),
  };
}

/** Réduit la saturation jusqu'à une couleur affichable à l'écran. */
function toHex({ l, c, h }: Lch) {
  for (let chroma = Math.max(0, c); ; chroma = Math.max(0, chroma - 0.01)) {
    const A = chroma * Math.cos(h);
    const B = chroma * Math.sin(h);
    const L = (l + 0.3963377774 * A + 0.2158037573 * B) ** 3;
    const M = (l - 0.1055613458 * A - 0.0638541728 * B) ** 3;
    const S = (l - 0.0894841775 * A - 1.291485548 * B) ** 3;
    const rgb = [
      4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
      -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
      -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S,
    ];
    if (!chroma || rgb.every((v) => v >= -0.002 && v <= 1.002)) {
      return `#${rgb
        .map((v) => Math.round(255 * toGamma(Math.min(1, Math.max(0, v)))))
        .map((v) => v.toString(16).padStart(2, '0'))
        .join('')}`;
    }
  }
}

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) =>
    toLinear(parseInt(hex.slice(i, i + 2), 16) / 255),
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

const INK = '#17130a';
const DEGREE = Math.PI / 180;
const known = new Map<string, Inks>();

export function inksOf(color: string): Inks {
  const base = /^#[0-9a-f]{6}$/i.test(color) ? color.toLowerCase() : '#2a2fb8';
  const cached = known.get(base);
  if (cached) return cached;
  const { l, c, h } = toLch(base);
  // Le texte blanc a la priorité dès qu'il est lisible (3:1 pour ces grands caractères).
  const onDark = contrast(base, '#ffffff') >= 3.2;
  const inks = onDark
    ? {
        on: '#ffffff',
        a: toHex({ l: l * 0.74, c: c * 0.95, h }),
        b: toHex({
          l: Math.min(l + 0.2, 0.86),
          c: Math.min(c * 1.05, 0.2),
          h: h + 14 * DEGREE,
        }),
        c: base,
      }
    : {
        on: INK,
        a: toHex({
          l: Math.min(l - 0.2, 0.6),
          c: Math.min(0.21, c * 1.3 + 0.07),
          h: h - 4 * DEGREE,
        }),
        b: toHex({ l: Math.min(l + 0.09, 0.98), c: c * 0.55, h }),
        c: base,
      };
  known.set(base, inks);
  return inks;
}

// --- Motifs : dessinés sur une plaque de 300 × 250 ---

type Ink = 'a' | 'b' | 'c';
type Plate = Record<Ink, string>;
type Draw = (ink: Plate) => string;

const n1 = (value: number) => Math.round(value * 10) / 10;
const range = (from: number, to: number) =>
  Array.from({ length: to - from }, (_, i) => from + i);
const path = (d: string, fill: string) => `<path d="${d}" fill="${fill}"/>`;
const dot = (x: number, y: number, r: number, fill: string) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const line = (d: string, color: string, width: number) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}"/>`;
const box = (x: number, y: number, w: number, h: number, r: number, fill: string) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;

const pellicule: Draw = ({ a, b, c }) => {
  const strip = (x: number, y: number, film: string, frame: string) =>
    box(x, -260, 122, 900, 0, film) +
    range(-8, 24)
      .map((k) => y + k * 27)
      .map((v) => box(x + 8, v, 11, 14, 3, c) + box(x + 103, v, 11, 14, 3, c))
      .join('') +
    range(-3, 8)
      .map((k) => box(x + 27, y + k * 81 - 6, 68, 68, 7, frame))
      .join('');
  return `<g transform="rotate(24 150 125)">${strip(-128, 0, a, c)}${strip(14, 22, b, a)}${strip(156, -14, a, c)}${strip(298, 30, b, a)}</g>`;
};

const disques: Draw = ({ a, b, c }) =>
  [
    [62, 70],
    [238, 70],
    [150, 214],
    [-26, 214],
    [326, 214],
  ]
    .map(
      ([x, y]) =>
        dot(x, y, 84, a) +
        dot(x, y, 70, b) +
        dot(x, y, 60, a) +
        dot(x, y, 47, c) +
        dot(x, y, 37, a) +
        dot(x, y, 22, b) +
        dot(x, y, 8, c) +
        range(0, 20)
          .map((i) => (i / 10) * Math.PI)
          .map((t) => dot(n1(x + 77 * Math.cos(t)), n1(y + 77 * Math.sin(t)), 2.6, b))
          .join(''),
    )
    .join('');

const ecailles: Draw = ({ a, b, c }) =>
  range(-1, 6)
    .reverse()
    .flatMap((r) =>
      range(-1, 4).map((i) => [i * 100 + (r % 2 ? 50 : 0) + 50, r * 50 + 62]),
    )
    .map(
      ([x, y]) =>
        dot(x, y, 56, c) + dot(x, y, 50, a) + dot(x, y, 37, b) + dot(x, y, 25, a) + dot(x, y, 12, c),
    )
    .join('');

const vagues: Draw = ({ a, b }) =>
  range(0, 9)
    .map((i) => {
      const start = -120 + (i % 2 ? 0 : 60);
      const d = `M${start} ${i * 36 - 10}${'q30 -34 60 0t60 0'.repeat(4)}`;
      return i % 3 === 1 ? line(d, b, 9) : line(d, a, 19);
    })
    .join('');

const losanges: Draw = ({ a, b, c }) => {
  const rhomb = (x: number, y: number, k: number, fill: string) =>
    path(`M${x} ${n1(y - 62 * k)}L${n1(x + 50 * k)} ${y}L${x} ${n1(y + 62 * k)}L${n1(x - 50 * k)} ${y}Z`, fill);
  return range(0, 6)
    .flatMap((r) =>
      range(0, 4).map((i) => {
        const [x, y] = [i * 100 + (r % 2 ? 50 : 0), r * 62];
        return (
          rhomb(x, y, 0.94, a) + rhomb(x, y, 0.66, r % 2 ? c : b) + rhomb(x, y, 0.4, a) + rhomb(x, y, 0.16, b)
        );
      }),
    )
    .join('');
};

const escalier: Draw = ({ a, b }) =>
  range(-3, 9)
    .map((k) => {
      const d = `M${k * 60} 0${'v30h-30'.repeat(11)}`;
      return k % 3 ? line(d, a, 18) : line(d, b, 10);
    })
    .join('');

const petales: Draw = ({ a, b, c }) =>
  [
    [86, 122, 1.12],
    [268, 30, 0.72],
    [262, 236, 0.72],
  ]
    .map(
      ([x, y, q]) =>
        range(0, 10)
          .map(
            (i) =>
              `<ellipse cx="${x}" cy="${n1(y - 70 * q)}" rx="${n1(21 * q)}" ry="${n1(58 * q)}" fill="${i % 2 ? a : b}" transform="rotate(${i * 36} ${x} ${y})"/>`,
          )
          .join('') +
        dot(x, y, n1(34 * q), c) +
        dot(x, y, n1(24 * q), a) +
        dot(x, y, n1(10 * q), b),
    )
    .join('');

const barres: Draw = ({ a, b }) =>
  [70, 130, 190, 110, 230, 160, 250, 90, 200, 140]
    .map((h, i) => box(5 + i * 30, 142 - h / 2, 20, h, 10, i % 3 === 1 ? b : a))
    .join('');

const rayons: Draw = ({ a, b, c }) => {
  const [x, y, n] = [226, 74, 26];
  const at = (i: number) => {
    const t = (i / n) * 2 * Math.PI;
    return `${n1(x + 460 * Math.cos(t))} ${n1(y + 460 * Math.sin(t))}`;
  };
  return (
    range(0, n / 2)
      .map((i) => path(`M${x} ${y}L${at(i * 2)} ${at(i * 2 + 1)}Z`, a))
      .join('') +
    dot(x, y, 64, b) +
    dot(x, y, 46, c) +
    dot(x, y, 28, b) +
    dot(x, y, 11, a)
  );
};

const jetons: Draw = ({ a, b, c }) => {
  const shapes = [
    (x: number, y: number) =>
      path(`M${x - 9} ${y - 27}h18v18h18v18h-18v18h-18v-18h-18v-18h18z`, b),
    (x: number, y: number) => dot(x, y, 27, b) + dot(x, y, 14, c),
    (x: number, y: number) => path(`M${x} ${y - 28}L${x + 29} ${y + 23}H${x - 29}Z`, b),
    (x: number, y: number) => box(x - 24, y - 24, 48, 48, 8, b) + box(x - 12, y - 12, 24, 24, 3, c),
  ];
  return range(0, 4)
    .flatMap((r) =>
      range(0, 5).map((i) => {
        const [x, y] = [i * 84 - 12 + (r % 2 ? 42 : 0), r * 76 + 16];
        return dot(x, y, 38, a) + shapes[(i + r * 2) % 4](x, y);
      }),
    )
    .join('');
};

const MOTIFS = {
  pellicule,
  disques,
  ecailles,
  vagues,
  losanges,
  escalier,
  petales,
  barres,
  rayons,
  jetons,
} satisfies Record<string, Draw>;

export type Motif = keyof typeof MOTIFS;
export const MOTIF_NAMES: Record<Motif, string> = {
  pellicule: 'Pellicule',
  disques: 'Disques',
  ecailles: 'Écailles',
  vagues: 'Vagues',
  losanges: 'Losanges',
  escalier: 'Escalier',
  petales: 'Pétales',
  barres: 'Barres',
  rayons: 'Rayons',
  jetons: 'Jetons',
};

const BY_CATEGORY: Record<Category, Motif[]> = {
  STREAMING: ['pellicule', 'barres', 'ecailles'],
  MUSIC: ['disques', 'vagues'],
  SOFTWARE: ['losanges', 'petales', 'escalier'],
  GAMING: ['jetons', 'escalier'],
  OTHER: ['rayons', 'petales', 'vagues'],
};

/** Motif choisi par le vendeur, sinon toujours le même pour un nom donné. */
export function motifOf(motif: string, category: Category, name: string): Motif {
  if (motif in MOTIFS) return motif as Motif;
  const choices = BY_CATEGORY[category] ?? BY_CATEGORY.OTHER;
  const sum = [...name].reduce((total, char) => total + char.charCodeAt(0), 0);
  return choices[sum % choices.length];
}

/** Contenu SVG d'un motif. Sans encres, il prend celles du pass qui l'entoure. */
export const drawMotif = (
  motif: Motif,
  inks: Plate = { a: 'var(--a)', b: 'var(--b)', c: 'var(--c)' },
) => MOTIFS[motif](inks);
