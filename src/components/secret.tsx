'use client';

import { useState, useSyncExternalStore } from 'react';
import { CopyButton } from './copy-button';
import { Scratch } from './scratch';

const never = () => () => {};

/**
 * Mot de passe ou code PIN. La première fois, il se gratte. Ensuite, il reste
 * caché derrière un bouton, pour ne pas s'afficher devant quelqu'un d'autre.
 */
export function Secret({
  id,
  label,
  value,
}: {
  id: string;
  label: string;
  value: string;
}) {
  const key = `pp-gratte:${id}`;
  const scratched = useSyncExternalStore(
    never,
    () => {
      try {
        return localStorage.getItem(key) === '1';
      } catch {
        return true;
      }
    },
    () => true,
  );
  const [open, setOpen] = useState(false);
  const [fresh, setFresh] = useState(false);

  return (
    <div className="border-b-[1.5px] border-[#2a2fb855] py-2.5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[0.9375rem] text-[#17130ac4]">{label}</p>
        <div className="-my-1.5 flex items-center">
          {scratched && !fresh && (
            <button
              type="button"
              className="link min-h-11 px-2"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              {open ? 'Cacher' : 'Afficher'}
              <span className="sr-only"> {label.toLowerCase()}</span>
            </button>
          )}
          <CopyButton value={value} label={label.toLowerCase()} />
        </div>
      </div>
      {scratched && !fresh ? (
        <p className="code min-h-8 text-lg text-carbon">
          {open ? value : <span aria-label="Caché">{'•'.repeat(Math.min(12, value.length))}</span>}
        </p>
      ) : (
        <div className="mt-1">
          <Scratch
            value={value}
            label={label.toLowerCase()}
            onReveal={() => {
              setFresh(true);
              try {
                localStorage.setItem(key, '1');
              } catch {
                // Navigation privée : à gratter de nouveau la prochaine fois.
              }
            }}
          />
        </div>
      )}
    </div>
  );
}
