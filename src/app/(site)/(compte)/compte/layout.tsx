import type { Metadata } from 'next';
import { AccountShell } from '@/components/account/account-context';

export const metadata: Metadata = {
  title: 'Mes pass',
  robots: { index: false, follow: false },
};

export default function AccountLayout({ children }: LayoutProps<'/compte'>) {
  return <AccountShell>{children}</AccountShell>;
}
