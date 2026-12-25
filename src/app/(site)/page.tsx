import Link from 'next/link';
import { Composer } from '@/components/composer';
import { How } from '@/components/how';
import { Questions } from '@/components/questions';
import { Storefront } from '@/components/rack';
import { Sheet } from '@/components/shell';
import { WakeApi } from '@/components/wake-api';
import { WalletPreview } from '@/components/wallet-preview';
import { BEFORE } from '@/lib/questions';
import { getServices, getShop } from '@/lib/server';

export default async function Home() {
  const [services, shop] = await Promise.all([getServices(), getShop()]);
  return (
    <>
      <WakeApi />
      <div className="wrap pb-[clamp(4rem,8vw,7rem)]">
        {services.length > 0 && <Composer services={services} shop={shop} />}
        <Storefront services={services} />
      </div>

      <Sheet>
        <How shop={shop} />
      </Sheet>

      <section className="wrap grid items-center gap-x-[clamp(2rem,7vw,7rem)] gap-y-12 py-[clamp(4rem,9vw,8rem)] md:grid-cols-2">
        <div>
          <h2 className="display title">Tous vos pass dans la même poche</h2>
          <p className="lead mt-6">
            Avec un compte, vos pass vous suivent du téléphone à l’ordinateur. Vous voyez les jours
            qui restent, vous renouvelez sans rien ressaisir et vous êtes prévenu avant la fin.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link href="/inscription" className="btn">
              Créer mon compte
            </Link>
            <Link href="/connexion" className="link tap">
              J’ai déjà un compte
            </Link>
          </div>
        </div>
        <WalletPreview services={services} />
      </section>

      <Sheet>
        <section className="wrap grid gap-x-[clamp(2rem,6vw,6rem)] gap-y-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div>
            <h2 className="display title">Avant d’acheter</h2>
            <Link href="/aide" className="link tap mt-4">
              Toute l’aide
            </Link>
          </div>
          <Questions items={BEFORE} />
        </section>
      </Sheet>
    </>
  );
}
