'use client';

/** Dernier recours, quand même l'en-tête du site ne peut pas s'afficher. */
export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="fr">
      <body
        style={{
          margin: 0,
          minHeight: '100svh',
          display: 'grid',
          alignContent: 'center',
          padding: 'clamp(1.25rem, 6vw, 6rem)',
          background: '#ffc51f',
          color: '#17130a',
          font: '500 1.125rem/1.5 system-ui, sans-serif',
        }}
      >
        <title>PassPay</title>
        <h1 style={{ margin: 0, fontSize: 'clamp(2rem, 7vw, 4rem)', lineHeight: 1 }}>
          PassPay ne répond pas
        </h1>
        <p style={{ maxWidth: '44ch' }}>
          Le service redémarre peut-être. Patientez une minute, puis réessayez.
        </p>
        <button
          type="button"
          onClick={reset}
          style={{
            justifySelf: 'start',
            minHeight: '3.25rem',
            padding: '0 1.4rem',
            border: 0,
            borderRadius: 3,
            background: '#17130a',
            color: '#fff',
            font: 'inherit',
            fontWeight: 700,
          }}
        >
          Réessayer
        </button>
      </body>
    </html>
  );
}
