import type { Metadata } from 'next';
import { Orders } from '@/components/admin/orders';

export const metadata: Metadata = { title: 'Commandes' };

export default function OrdersPage() {
  return <Orders />;
}
