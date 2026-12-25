'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ApiError, errorText } from '@/lib/api';
import { enablePush, usePush } from '@/lib/push';
import { Bell, Check } from './icons';

/** Propose les notifications là où elles servent, sans rien demander d'office. */
export function Notify({
  path,
  label,
  done,
}: {
  path: string;
  label: string;
  done: string;
}) {
  const state = usePush(path);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (state === 'loading' || state === 'unsupported') return null;
  if (state === 'on') {
    return (
      <p className="flex min-h-11 items-center gap-2.5 font-medium">
        <Check /> {done}
      </p>
    );
  }
  if (state === 'install') {
    return (
      <p className="text-[0.9375rem]">
        Pour être prévenu sur iPhone, ajoutez d’abord PassPay à l’écran d’accueil.{' '}
        <Link href="/aide#installer" className="link">
          Comment faire
        </Link>
      </p>
    );
  }
  if (state === 'denied') {
    return (
      <p className="text-[0.9375rem]">
        Les notifications sont bloquées pour ce site dans les réglages de votre navigateur.
      </p>
    );
  }
  return (
    <div>
      <button
        type="button"
        className="btn btn-line"
        aria-busy={busy}
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setError('');
          try {
            await enablePush(path);
          } catch (reason) {
            setError(
              reason instanceof ApiError
                ? errorText(reason)
                : 'Ce navigateur a refusé les notifications.',
            );
          }
          setBusy(false);
        }}
      >
        <Bell /> {label}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-alert">
          {error}
        </p>
      )}
    </div>
  );
}
