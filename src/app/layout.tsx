import type { Metadata, Viewport } from 'next';
import { Martian_Mono, Special_Gothic } from 'next/font/google';
import { Worker } from '@/components/worker';
import { SITE_URL } from '@/lib/server';
import './globals.css';

const gothic = Special_Gothic({
  subsets: ['latin'],
  axes: ['wdth'],
  variable: '--font-gothic',
});
// Distingue bien 0 et O, 1, l et I : pour les mots de passe et les codes.
const martian = Martian_Mono({
  subsets: ['latin'],
  variable: '--font-martian',
  preload: false,
});

const description =
  'Netflix, Spotify, Canva, PlayStation Plus : choisissez un pass, payez par Mobile Money et recevez vos identifiants sur une page privée.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'PassPay, des abonnements prêts à l’emploi', template: '%s · PassPay' },
  description,
  applicationName: 'PassPay',
  openGraph: { siteName: 'PassPay', locale: 'fr_CD', type: 'website', description },
  twitter: { card: 'summary_large_image' },
  appleWebApp: { title: 'PassPay', statusBarStyle: 'default' },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffc51f' },
    { media: '(prefers-color-scheme: dark)', color: '#1b1608' },
  ],
};

// Le thème choisi est appliqué avant le premier affichage, sans éclair de couleur.
const theme = `try{var t=localStorage.getItem('pp-theme');if(t)document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="fr"
      data-scroll-behavior="smooth"
      className={`${gothic.variable} ${martian.variable}`}
      suppressHydrationWarning
    >
      <body>
        <script dangerouslySetInnerHTML={{ __html: theme }} />
        {/* Bords irréguliers et encre inégale des tampons. */}
        <svg width="0" height="0" className="absolute" aria-hidden>
          <filter id="tampon">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" />
            <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.4 2.15" />
            <feComposite in="SourceGraphic" operator="in" result="ink" />
            <feTurbulence type="fractalNoise" baseFrequency="0.06" seed="2" />
            <feDisplacementMap in="ink" scale="2.5" />
          </filter>
        </svg>
        {children}
        <Worker />
      </body>
    </html>
  );
}
