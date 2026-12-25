import type { Metadata } from 'next';
import { EntryForm } from '@/components/account/entry-form';
import { WakeApi } from '@/components/wake-api';

export const metadata: Metadata = {
  title: 'Connexion',
  description: 'Retrouvez vos pass et leurs accès.',
};

export default function LoginPage() {
  return (
    <div className="wrap pt-6 pb-[clamp(4rem,9vw,8rem)] md:pt-12">
      <WakeApi />
      <EntryForm mode="connexion" />
    </div>
  );
}
