'use client';

import { useEffect } from 'react';
import { API_URL } from '@/lib/api';

/** Réveille le serveur dès l'arrivée du visiteur, avant qu'il ne commande. */
export function WakeApi() {
  useEffect(() => {
    fetch(`${API_URL}/health`).catch(() => {});
  }, []);
  return null;
}
