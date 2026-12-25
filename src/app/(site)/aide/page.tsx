import type { Metadata } from 'next';
import { OpenFromHash } from '@/components/open-from-hash';
import { Questions } from '@/components/questions';
import { Sheet } from '@/components/shell';
import { WhatsApp } from '@/components/icons';
import { whatsappLink } from '@/lib/api';
import { formatPhone } from '@/lib/format';
import { AFTER, BEFORE } from '@/lib/questions';
import { getShop } from '@/lib/server';

export const metadata: Metadata = {
  title: 'Aide',
  description:
    'Payer par Mobile Money, trouver ses identifiants, renouveler un pass, signaler un problème.',
  alternates: { canonical: '/aide' },
};

const columns =
  'wrap grid gap-x-[clamp(2rem,6vw,6rem)] gap-y-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]';

export default async function HelpPage() {
  const { whatsapp } = await getShop();
  return (
    <>
      <OpenFromHash />
      <section className={`${columns} pt-6 pb-[clamp(4rem,9vw,8rem)] md:pt-12`}>
        <div>
          <h1 className="display title">Un pass qui coince ?</h1>
          <p className="lead mt-5">
            Ouvrez-le dans « Mes pass » et touchez « Signaler un problème » : nous voyons aussitôt
            de quel pass il s’agit.
          </p>
          <a
            href={whatsappLink(whatsapp, 'Bonjour PassPay, j’ai besoin d’aide : ')}
            className="btn mt-7"
          >
            <WhatsApp /> {formatPhone(whatsapp)}
          </a>
        </div>
        <Questions items={AFTER} />
      </section>
      <Sheet>
        <section className={columns}>
          <h2 className="display title">Avant d’acheter</h2>
          <Questions items={BEFORE} />
        </section>
      </Sheet>
    </>
  );
}
