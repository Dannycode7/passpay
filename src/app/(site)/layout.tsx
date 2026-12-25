import Link from 'next/link';
import { Logo } from '@/components/logo';
import { WakeApi } from '@/components/wake-api';
import { whatsappLink } from '@/lib/api';

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <WakeApi />
      <a
        href="#contenu"
        className="btn sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50"
      >
        Aller au contenu
      </a>
      <header className="border-b border-line bg-card">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" aria-label="PassPay, accueil">
            <Logo />
          </Link>
          <nav aria-label="Principal" className="flex items-center gap-1 text-[15px] font-medium sm:gap-3">
            <Link href="/#aide" className="hidden rounded-md px-3 py-2.5 hover:text-brand sm:block">
              Aide
            </Link>
            <Link href="/mes-commandes" className="rounded-md px-3 py-2.5 hover:text-brand">
              Mes commandes
            </Link>
          </nav>
        </div>
      </header>
      <main id="contenu" className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6">
        {children}
      </main>
      <footer className="mt-20 border-t border-line bg-card">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 text-[15px] text-soft sm:px-6 md:flex-row md:justify-between">
          <p className="max-w-xl">
            PassPay est un revendeur indépendant. Les noms des services appartiennent à leurs
            propriétaires, qui ne sont ni partenaires ni responsables de PassPay.
          </p>
          <a
            href={whatsappLink('Bonjour PassPay, j’ai une question.')}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 font-semibold text-brand underline-offset-4 hover:underline"
          >
            Écrire sur WhatsApp
          </a>
        </div>
      </footer>
    </div>
  );
}
