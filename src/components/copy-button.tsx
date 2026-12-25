'use client';

import { useRef, useState } from 'react';
import { Check, Copy } from './icons';

export function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Navigateurs anciens ou page non sécurisée.
      const area = document.createElement('textarea');
      area.value = value;
      area.style.position = 'fixed';
      document.body.append(area);
      area.select();
      document.execCommand('copy');
      area.remove();
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1800);
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={`Copier ${label}`}
      className="grid size-11 flex-none place-items-center rounded-[3px] text-(--ink) transition-colors hover:bg-black/10"
    >
      {copied ? <Check /> : <Copy />}
      <span className="sr-only" aria-live="polite">
        {copied ? 'Copié' : ''}
      </span>
    </button>
  );
}
