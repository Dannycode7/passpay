import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'PassPay',
    short_name: 'PassPay',
    description: 'Vos abonnements, leurs accès et leurs jours restants.',
    lang: 'fr',
    start_url: '/compte',
    scope: '/',
    display: 'standalone',
    background_color: '#ffc51f',
    theme_color: '#ffc51f',
    icons: [
      { src: '/icones/192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icones/512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icones/masque.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'Mes pass', url: '/compte' },
      { name: 'Acheter un pass', url: '/#abonnements' },
    ],
  };
}
