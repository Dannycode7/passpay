// Largeurs réelles de Special Gothic Bold, en millièmes de cadratin, aux chasses
// 75, 100 et 125 %. Les lignes sont ainsi composées avant l'affichage, sans mesure
// dans le navigateur ni saut de mise en page.
const GLYPHS =
  ' !"#$%&\'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~’éèêëàâäîïôöùûüçœÉÈÊÀÂÎÔÙÛÇ…–€\u00a0·';
const WIDTHS = [
  [136, 217, 346, 559, 434, 592, 507, 178, 249, 249, 332, 351, 200, 288, 199, 287, 502, 291, 447, 463, 460, 459, 480, 407, 488, 477, 213, 213, 332, 353, 332, 420, 578, 501, 482, 477, 487, 426, 410, 489, 499, 232, 339, 462, 401, 647, 477, 504, 467, 510, 490, 453, 424, 494, 495, 711, 487, 464, 409, 247, 287, 247, 370, 328, 378, 434, 460, 421, 460, 428, 300, 463, 449, 221, 221, 434, 221, 653, 448, 450, 460, 460, 324, 397, 317, 443, 436, 626, 411, 419, 368, 288, 212, 288, 356, 184, 428, 428, 428, 428, 434, 434, 434, 221, 221, 450, 450, 443, 443, 443, 420, 683, 426, 426, 426, 501, 501, 232, 504, 494, 494, 477, 619, 412, 532, 136, 205],
  [188, 266, 398, 694, 598, 809, 679, 204, 310, 310, 451, 453, 261, 374, 260, 418, 666, 373, 581, 614, 656, 605, 621, 527, 622, 620, 268, 268, 430, 453, 430, 525, 793, 705, 656, 679, 685, 578, 530, 703, 696, 282, 415, 663, 534, 869, 692, 728, 630, 728, 644, 632, 606, 662, 690, 946, 658, 655, 579, 317, 418, 317, 497, 410, 413, 534, 588, 530, 588, 539, 373, 568, 562, 266, 266, 547, 266, 840, 562, 573, 588, 588, 412, 496, 410, 562, 547, 770, 515, 524, 482, 372, 242, 372, 485, 236, 539, 539, 539, 539, 534, 534, 534, 266, 266, 573, 573, 562, 562, 562, 531, 887, 578, 578, 578, 705, 705, 282, 728, 662, 662, 679, 825, 528, 752, 188, 266],
  [222, 299, 458, 841, 791, 1072, 897, 250, 379, 379, 549, 587, 286, 484, 285, 591, 912, 479, 787, 825, 857, 812, 834, 722, 867, 835, 293, 303, 560, 585, 560, 765, 1076, 900, 819, 902, 891, 763, 715, 939, 874, 316, 527, 816, 700, 1199, 848, 912, 794, 912, 813, 834, 796, 850, 905, 1297, 901, 954, 831, 390, 591, 390, 584, 564, 464, 693, 781, 717, 781, 742, 562, 721, 722, 298, 298, 703, 298, 1069, 722, 757, 781, 781, 514, 687, 569, 719, 715, 1087, 647, 698, 666, 463, 284, 463, 588, 270, 742, 742, 742, 742, 693, 693, 693, 298, 298, 757, 757, 719, 719, 719, 718, 1248, 763, 763, 763, 900, 900, 316, 912, 850, 850, 902, 865, 694, 997, 222, 293],
];
const TRACKING = -0.03;
const UNKNOWN = GLYPHS.indexOf('n');

/** Largeur d'un texte en cadratins, pour une chasse de 75 à 125 %. */
export function widthOf(text: string, stretch: number) {
  const low = stretch < 100 ? 0 : 1;
  const part = (stretch - (low ? 100 : 75)) / 25;
  let total = 0;
  for (const char of text) {
    const found = GLYPHS.indexOf(char);
    const i = found < 0 ? UNKNOWN : found;
    const [a, b] = [WIDTHS[low][i], WIDTHS[low + 1][i]];
    total += a + (b - a) * part;
  }
  return total / 1000 + text.length * TRACKING;
}

export type Fit = { size: number; stretch: number };
const round = (value: number) => Math.round(value * 100) / 100;

/**
 * Remplit une ligne : la chasse s'ajuste d'abord, puis la taille du texte.
 * `size`, `room` et `max` sont en centièmes de la largeur du cadre (cqw).
 */
export function fitLine(
  text: string,
  size: number,
  room = 100,
  max = size * 1.35,
): Fit {
  const narrow = widthOf(text, 75);
  const wide = widthOf(text, 125);
  if (narrow * size > room) return { size: round(room / narrow), stretch: 75 };
  if (wide * size < room) {
    return { size: round(Math.min(max, room / wide)), stretch: 125 };
  }
  let [low, high] = [75, 125];
  while (high - low > 0.5) {
    const middle = (low + high) / 2;
    if (widthOf(text, middle) * size < room) low = middle;
    else high = middle;
  }
  return { size, stretch: Math.floor(low) };
}

/** Nom d'un pass, sur deux lignes au plus, composé à la largeur de la carte. */
export function fitName(name: string): Fit & { lines: string[] } {
  const words = name.trim().split(/\s+/);
  let lines = [words.join(' ')];
  if (words.length > 1 && name.length > 8) {
    // La coupe qui équilibre le mieux les deux lignes.
    let best = Infinity;
    for (let i = 1; i < words.length; i++) {
      const pair = [words.slice(0, i).join(' '), words.slice(i).join(' ')];
      const longest = Math.max(...pair.map((line) => widthOf(line, 100)));
      if (longest < best) {
        best = longest;
        lines = pair;
      }
    }
  }
  const longest = lines.reduce((a, b) =>
    widthOf(a, 100) > widthOf(b, 100) ? a : b,
  );
  return { lines, ...fitLine(longest, 17, 85, 18.5) };
}
