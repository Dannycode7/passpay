import Link from 'next/link';
import type { ReactNode } from 'react';
import { getShop } from '@/lib/server';
import { whatsappLink } from '@/lib/api';
import { formatPhone } from '@/lib/format';
import { WhatsApp } from './icons';
import { Logo } from './logo';

export function Header({ notice }: { notice?: string }) {
  return (
    <>
      {notice && (
        <p className="no-print bg-(--action) px-4 py-2.5 text-center text-[0.9375rem] font-medium text-(--on-action)">
          {notice}
        </p>
      )}
      <header
        className="no-print wrap relative z-10 flex min-h-16 flex-wrap items-center gap-x-[clamp(0.9rem,3vw,2rem)] font-medium whitespace-nowrap lg:min-h-[4.5rem]"
        style={{ viewTransitionName: 'entete' }}
      >
        <Logo />
        <nav aria-label="Principale" className="flex flex-1 items-center gap-x-[clamp(0.9rem,3vw,2rem)]">
          <Link href="/#abonnements" className="tap hover:underline max-sm:hidden">
            Abonnements
          </Link>
          <Link href="/aide" className="tap ml-auto hover:underline sm:ml-0">
            Aide
          </Link>
          <Link href="/compte" className="tap font-bold hover:underline sm:ml-auto">
            Mes pass
          </Link>
        </nav>
      </header>
    </>
  );
}

const LINKS = [
  ['/#abonnements', 'Abonnements'],
  ['/compte', 'Mes pass'],
  ['/aide', 'Aide'],
  ['/conditions', 'Conditions de vente'],
  ['/confidentialite', 'Confidentialité'],
] as const;

export async function Footer() {
  const { whatsapp } = await getShop();
  return (
    <footer className="no-print perforated relative -mt-[0.45rem] bg-[#17130a] text-[#fff3cf] [--ring:#ffc51f]">
      <div className="wrap grid gap-x-16 gap-y-10 pt-16 pb-[max(3rem,env(safe-area-inset-bottom))] md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div>
          <p className="text-[clamp(1.5rem,1.2rem+1.4vw,2.25rem)] leading-[1.1] font-bold tracking-[-0.03em] [font-stretch:118%]">
            Une question avant de payer ?
          </p>
          <a
            href={whatsappLink(whatsapp, 'Bonjour PassPay, ')}
            className="mt-4 inline-flex min-h-11 items-center gap-3 text-lg font-semibold text-[#ffc51f] underline decoration-2 underline-offset-4 hover:decoration-4"
          >
            <WhatsApp size={24} />
            {formatPhone(whatsapp)}
          </a>
          <p className="mt-10 max-w-[52ch] text-[0.9375rem] text-[#d6c99d]">
            PassPay est un revendeur indépendant. Les noms des services appartiennent à leurs
            propriétaires, qui ne sont pas partenaires de PassPay.
          </p>
        </div>
        <nav aria-label="Pied de page">
          <ul className="grid grid-cols-[repeat(auto-fit,minmax(9.5rem,1fr))] gap-x-8">
            {LINKS.map(([href, label]) => (
              <li key={href}>
                <Link href={href} className="tap hover:underline">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}

/** Feuille blanche posée sur le mur, au bord perforé. */
export const Sheet = ({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) => (
  <div
    className={`perforated bg-sheet py-[clamp(4rem,9vw,8rem)] [--soft:var(--sheet-soft)] ${className}`}
  >
    {children}
  </div>
);
