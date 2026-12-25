import type { Metadata } from 'next';
import { Forgot } from '@/components/account/recovery';
import { getShop } from '@/lib/server';

export const metadata: Metadata = {
  title: 'Mot de passe oublié',
  robots: { index: false },
};

export default async function ForgotPage() {
  return (
    <div className="wrap pt-6 pb-[clamp(4rem,9vw,8rem)] md:pt-12">
      <Forgot shop={await getShop()} />
    </div>
  );
}
