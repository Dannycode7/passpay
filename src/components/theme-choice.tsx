'use client';

import { setTheme, type Theme, useTheme } from '@/lib/theme';

const THEMES: [Theme, string][] = [
  ['auto', 'Comme l’appareil'],
  ['clair', 'Clair'],
  ['sombre', 'Sombre'],
];

export function ThemeChoice() {
  const theme = useTheme();
  return (
    <fieldset>
      <legend className="field-label">Couleurs du site</legend>
      <div className="mt-1 flex flex-wrap gap-x-7">
        {THEMES.map(([value, label]) => (
          <label key={value} className="choice border-0">
            <input
              type="radio"
              name="theme"
              checked={theme === value}
              onChange={() => setTheme(value)}
            />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
