'use client';

import { useCallback, useEffect, useState } from 'react';
import { api, ApiError } from '@/lib/api';
import type { TrackedOrder } from '@/lib/types';

const EVERY = 12_000;

/** Suit une commande, et se met à jour seule tant qu'elle attend quelque chose. */
export function useOrder(token: string) {
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [error, setError] = useState<ApiError | null>(null);

  const load = useCallback(async () => {
    try {
      setOrder(await api<TrackedOrder>(`/orders/${token}`));
      setError(null);
    } catch (reason) {
      setError(reason instanceof ApiError ? reason : new ApiError('', 0));
    }
  }, [token]);

  const waiting =
    !order ||
    order.status === 'PENDING' ||
    order.status === 'PAID' ||
    (!!order.ticket && !order.ticket.closedAt);

  useEffect(() => {
    void (async () => load())();
  }, [load]);

  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === 'visible') void load();
    };
    const timer = waiting ? setInterval(refresh, EVERY) : undefined;
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [load, waiting]);

  return { order, error, setOrder, reload: load };
}
