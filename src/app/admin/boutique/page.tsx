import type { Metadata } from 'next';
import { Counter } from '@/components/admin/counter';

export const metadata: Metadata = { title: 'Boutique' };

export default function CounterPage() {
  return <Counter />;
}
