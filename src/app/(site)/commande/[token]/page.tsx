import type { Metadata } from 'next';
import { OrderTracker } from '@/components/order-tracker';

// Le lien donne accès aux identifiants : il ne doit ni être indexé, ni fuiter ailleurs.
export const metadata: Metadata = {
  title: 'Ma commande',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
};

export default async function OrderPage({ params }: { params: Promise<{ token: string }> }) {
  return <OrderTracker token={(await params).token} />;
}
