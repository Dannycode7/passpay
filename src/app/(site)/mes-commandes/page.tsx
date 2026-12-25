import type { Metadata } from 'next';
import { SavedOrders } from '@/components/saved-orders';

export const metadata: Metadata = { title: 'Mes commandes', robots: { index: false } };

export default function MyOrdersPage() {
  return (
    <div className="mx-auto max-w-2xl py-10 sm:py-14">
      <h1 className="text-4xl font-bold">Mes commandes</h1>
      <p className="mt-3 text-lg text-soft">
        Les commandes passées depuis cet appareil. Pour les autres, ouvrez le lien reçu sur WhatsApp.
      </p>
      <SavedOrders />
    </div>
  );
}
