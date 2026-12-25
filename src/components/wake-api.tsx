'use client';

import { useEffect } from 'react';

const API = process.env.NEXT_PUBLIC_API_URL;

/** Réveille le serveur gratuit dès l'arrivée du visiteur, avant qu'il commande. */
export function WakeApi() {
  useEffect(() => {
    if (API) void fetch(`${API}/health`).catch(() => null);
  }, []);
  return null;
}
