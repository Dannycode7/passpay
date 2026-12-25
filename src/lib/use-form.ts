'use client';

import { type SubmitEvent, useState } from 'react';
import { errorText } from './api';

/** Envoi d'un formulaire : attente, erreur et message de réussite. */
export function useForm(send: (form: FormData, element: HTMLFormElement) => Promise<string | void>) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  return {
    busy,
    error,
    done,
    async submit(event: SubmitEvent<HTMLFormElement>) {
      event.preventDefault();
      const element = event.currentTarget;
      setBusy(true);
      setError('');
      setDone('');
      try {
        setDone((await send(new FormData(element), element)) ?? '');
      } catch (reason) {
        setError(errorText(reason));
      }
      setBusy(false);
    },
  };
}
