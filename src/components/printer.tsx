'use client';

import { type ReactNode, useEffect, useState } from 'react';

/**
 * L'attente d'une réponse : un ticket sort de la fente. Le serveur gratuit peut
 * mettre une minute à se réveiller, et le ticket le dit au bout de quelques secondes.
 */
export function Printer({ title, children }: { title: string; children?: ReactNode }) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 5000);
    return () => clearTimeout(timer);
  }, []);
  return (
    <div className="printer" role="status">
      <div className="receipt paper">
        <p className="font-bold">{title}</p>
        {children}
        <p className="mt-3 text-[0.9375rem] text-soft">
          {slow
            ? 'Le serveur se réveille, cela peut prendre une minute. Gardez la page ouverte.'
            : 'Un instant.'}
          <span className="animate-[blink_1.1s_steps(2)_infinite]" aria-hidden>
            {' '}
            ▮
          </span>
        </p>
      </div>
    </div>
  );
}
