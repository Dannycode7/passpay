'use client';

import { useSearchParams } from 'next/navigation';
import { type ReactNode, useEffect, useRef } from 'react';
import { Cross } from '../icons';

/** Un panneau a sa propre adresse : une alerte peut l'ouvrir, et « retour » le ferme. */
export function openPanel(name: string, value: string) {
  const url = new URL(location.href);
  url.searchParams.set(name, value);
  window.history.pushState({ panneau: true }, '', url);
}

function closePanel(name: string) {
  const url = new URL(location.href);
  if (!url.searchParams.has(name)) return;
  if ((window.history.state as { panneau?: boolean } | null)?.panneau) {
    window.history.back();
  } else {
    url.searchParams.delete(name);
    window.history.replaceState(null, '', url);
  }
}

export function usePanel(name: string) {
  return {
    value: useSearchParams().get(name),
    close: () => closePanel(name),
  };
}

/** Panneau posé par-dessus la page : plein écran sur téléphone, à droite ailleurs. */
export function Drawer({
  open,
  onClose,
  label,
  wide = false,
  children,
}: {
  open: boolean;
  onClose: () => void;
  label: string;
  wide?: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  // Un clic à côté ferme le panneau, sauf si une saisie serait perdue.
  const outside = useRef(false);
  const typed = useRef(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      typed.current = false;
      dialog.showModal();
      // Le panneau d'abord, plutôt que son bouton de fermeture.
      dialog.querySelector<HTMLElement>('.drawer-body')?.focus();
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      className={`drawer ${wide ? 'drawer-wide' : ''}`}
      onClose={onClose}
      onInput={() => {
        typed.current = true;
      }}
      onPointerDown={(event) => {
        outside.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        if (outside.current && event.target === event.currentTarget && !typed.current) onClose();
      }}
    >
      {open && (
        <div className="drawer-body" tabIndex={-1}>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="mb-3 -ml-2.5 grid size-11 place-items-center rounded-[3px] hover:bg-ink/10"
          >
            <Cross />
          </button>
          {children}
        </div>
      )}
    </dialog>
  );
}
