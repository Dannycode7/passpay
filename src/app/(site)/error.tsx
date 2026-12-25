'use client';

import { useEffect } from 'react';

export default function SiteError({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <div className="wrap flex-1 pt-6 pb-[clamp(5rem,10vw,9rem)] md:pt-12">
      <h1 className="display title">La page n’a pas pu s’ouvrir</h1>
      <p className="lead mt-5">
        Votre commande et votre paiement ne sont pas touchés. Réessayez dans un instant.
      </p>
      <button type="button" className="btn mt-7" onClick={reset}>
        Réessayer
      </button>
    </div>
  );
}
