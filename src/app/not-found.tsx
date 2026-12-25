import type { Metadata } from 'next';
import Link from 'next/link';
import { Footer, Header } from '@/components/shell';

export const metadata: Metadata = { title: 'Page introuvable' };

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="wrap flex-1 pt-6 pb-[clamp(5rem,10vw,9rem)] md:pt-12">
        <div className="relative h-24 border-t-[7px] border-(--rod)" aria-hidden>
          <span className="hook left-[clamp(4rem,12vw,9rem)]" />
        </div>
        <h1 className="display title">Rien sur ce crochet</h1>
        <p className="lead mt-5">
          Cette page n’existe pas, ou ce pass n’est plus en vente. Votre commande, elle, est
          toujours à sa place.
        </p>
        <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link href="/#abonnements" className="btn">
            Voir les abonnements
          </Link>
          <Link href="/compte" className="link tap">
            Retrouver mes pass
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
