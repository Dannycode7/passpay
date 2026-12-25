import type { Metadata } from 'next';
import { History } from '@/components/account/history';

export const metadata: Metadata = { title: 'Mes commandes' };

export default function OrdersPage() {
  return <History />;
}
