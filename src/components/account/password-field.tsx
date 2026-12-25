'use client';

import { useState } from 'react';

export function PasswordField({
  name,
  label,
  fresh = false,
}: {
  name: string;
  label: string;
  /** Nouveau mot de passe : le navigateur peut en proposer un. */
  fresh?: boolean;
}) {
  const [shown, setShown] = useState(false);
  return (
    <div className="field">
      <label htmlFor={name} className="field-label">
        {label}
      </label>
      <div className="relative">
        <input
          id={name}
          name={name}
          type={shown ? 'text' : 'password'}
          autoComplete={fresh ? 'new-password' : 'current-password'}
          autoCapitalize="none"
          spellCheck={false}
          required
          minLength={fresh ? 8 : 1}
          maxLength={200}
          aria-describedby={fresh ? `${name}-aide` : undefined}
          className="input pr-24"
        />
        <button
          type="button"
          onClick={() => setShown(!shown)}
          aria-pressed={shown}
          className="link absolute inset-y-0 right-0 px-2 text-[0.9375rem]"
        >
          {shown ? 'Cacher' : 'Afficher'}
        </button>
      </div>
      {fresh && (
        <p id={`${name}-aide`} className="field-hint mt-1">
          Au moins 8 caractères. Quelques mots à la suite se retiennent bien.
        </p>
      )}
    </div>
  );
}
