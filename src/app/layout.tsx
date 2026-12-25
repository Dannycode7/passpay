import type { Metadata, Viewport } from 'next';
import { Onest } from 'next/font/google';
import './globals.css';

const onest = Onest({ variable: '--font-onest', subsets: ['latin', 'latin-ext'] });

const description =
  'Netflix, Spotify, Canva et d’autres abonnements, commandés en deux minutes et livrés par WhatsApp en RDC.';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: { default: 'PassPay : vos abonnements en RDC', template: '%s | PassPay' },
  description,
  openGraph: { siteName: 'PassPay', locale: 'fr_CD', type: 'website', description },
};

export const viewport: Viewport = { themeColor: '#f3f5f9' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={onest.variable}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
