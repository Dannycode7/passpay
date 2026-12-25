import type { Metadata } from 'next';
import { EntryForm } from '@/components/account/entry-form';
import { WakeApi } from '@/components/wake-api';

export const metadata: Metadata = {
  title: 'Créer mon compte',
  description: 'Un compte PassPay garde tous vos pass, leurs accès et leurs dates de fin.',
};

export default function RegisterPage() {
  return (
    <div className="wrap pt-6 pb-[clamp(4rem,9vw,8rem)] md:pt-12">
      <WakeApi />
      <EntryForm mode="inscription" />
    </div>
  );
}
