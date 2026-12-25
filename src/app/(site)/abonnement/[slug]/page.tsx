import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { OrderForm } from '@/components/order-form';
import { getServices } from '@/lib/api';

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

const find = async (slug: string) => (await getServices()).find((s) => s.slug === slug);

export async function generateStaticParams() {
  return (await getServices()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const service = await find((await params).slug);
  return service ? { title: service.name, description: service.description } : {};
}

export default async function ServicePage({ params }: Props) {
  const service = await find((await params).slug);
  if (!service) notFound();
  return (
    <div className="mx-auto max-w-3xl py-8 sm:py-12">
      <div
        className="pass rounded-2xl bg-card"
        style={{ '--stub': '132px' } as React.CSSProperties}
      >
        <h1
          className="flex h-33 items-center rounded-t-2xl px-6 text-3xl font-bold text-white sm:px-8 sm:text-4xl"
          style={{ background: service.color }}
        >
          {service.name}
        </h1>
        <div className="border-t-2 border-dashed border-line p-6 sm:p-8">
          <p className="text-lg text-soft">{service.description}</p>
          <OrderForm serviceName={service.name} plans={service.plans} />
        </div>
      </div>
    </div>
  );
}
