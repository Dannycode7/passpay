'use client';

import { useEffect } from 'react';

/** Installe le travailleur de fond, une fois la page affichée. */
export function Worker() {
  useEffect(() => {
    if (process.env.NODE_ENV === 'production' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).catch(() => null);
    }
  }, []);
  return null;
}
