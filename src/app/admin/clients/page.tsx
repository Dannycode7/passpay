import type { Metadata } from 'next';
import { Customers } from '@/components/admin/customers';

export const metadata: Metadata = { title: 'Clients' };

export default function CustomersPage() {
  return <Customers />;
}
