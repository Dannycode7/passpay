'use client';

import { useState } from 'react';

export function CopyButton({ value, label = 'Copier' }: { value: string; label?: string }) {
  const [state, setState] = useState<'idle' | 'done' | 'failed'>('idle');
  return (
    <button
      type="button"
      className="btn-quiet shrink-0 text-[15px]"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setState('done');
        } catch {
          setState('failed');
        }
        setTimeout(() => setState('idle'), 2000);
      }}
    >
      <span aria-live="polite">
        {state === 'done' ? 'Copié' : state === 'failed' ? 'Copie refusée' : label}
      </span>
    </button>
  );
}
