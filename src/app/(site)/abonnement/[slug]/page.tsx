import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { OrderDesk } from '@/components/order-desk';
import { Questions } from '@/components/questions';
import { Rack } from '@/components/rack';
import { Sheet } from '@/components/shell';
import { WakeApi } from '@/components/wake-api';
import { formatPrice } from '@/lib/format';
import { AFTER, BEFORE } from '@/lib/questions';
import { getServices, getShop, SITE_URL } from '@/lib/server';

type Props = PageProps<'/abonnement/[slug]'>;

const find = async ({ params }: Props) => {
  const { slug } = await params;
  return (await getServices()).find((service) => service.slug === slug);
};

export async function generateStaticParams() {
  return (await getServices()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const service = await find(props);
  if (!service) return {};
  const lowest = Math.min(...service.plans.map(({ priceCents }) => priceCents));
  const title = `${service.name} dès ${formatPrice(lowest)}`;
  return {
    title,
    description: `${service.description} Paiement par Mobile Money, identifiants livrés sur une page privée.`,
    alternates: { canonical: `/abonnement/${service.slug}` },
    openGraph: { title, url: `/abonnement/${service.slug}` },
  };
}

export default async function ServicePage(props: Props) {
  const [service, services, shop] = await Promise.all([
    find(props),
    getServices(),
    getShop(),
  ]);
  if (!service) notFound();
  const others = services
    .filter(({ slug }) => slug !== service.slug)
    .sort(
      (a, b) =>
        Number(b.category === service.category) - Number(a.category === service.category),
    )
    .slice(0, 4);

  const product = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: service.name,
    description: service.description,
    offers: service.plans.map((plan) => ({
      '@type': 'Offer',
      name: plan.name,
      price: (plan.priceCents / 100).toFixed(2),
      priceCurrency: 'USD',
      availability: 'https://schema.org/InStock',
      url: `${SITE_URL}/abonnement/${service.slug}`,
    })),
  };

  return (
    <>
      <WakeApi />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(product).replace(/</g, '\\u003c'),
        }}
      />
      <div className="wrap pt-2 pb-[clamp(4rem,9vw,8rem)]">
        <Link href="/#abonnements" className="link tap mb-4 md:mb-8">
          Tous les pass
        </Link>
        <OrderDesk service={service} shop={shop} />
      </div>
      <Sheet>
        <section className="wrap grid gap-x-[clamp(2rem,6vw,6rem)] gap-y-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <h2 className="display title">Bon à savoir</h2>
          <Questions items={[BEFORE[0], BEFORE[1], BEFORE[3], AFTER[2]]} />
        </section>
      </Sheet>
      {others.length > 0 && (
        <section className="wrap py-[clamp(4rem,9vw,8rem)]">
          <h2 className="display title mb-8">Sur la même tringle</h2>
          <Rack services={others} />
        </section>
      )}
    </>
  );
}
