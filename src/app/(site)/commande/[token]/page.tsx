import type { Metadata } from 'next';
import { Tracker } from '@/components/order/tracker';
import { getServices, getShop } from '@/lib/server';

export const metadata: Metadata = {
  title: 'Ma commande',
  robots: { index: false, follow: false },
};

export default async function OrderPage({ params }: PageProps<'/commande/[token]'>) {
  const [{ token }, services, shop] = await Promise.all([params, getServices(), getShop()]);
  return (
    <div className="wrap pt-4 pb-[clamp(4rem,9vw,8rem)] md:pt-8">
      <Tracker token={token} services={services} shop={shop} />
    </div>
  );
}
