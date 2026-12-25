import type { Metadata } from 'next';
import { Reset } from '@/components/account/recovery';

export const metadata: Metadata = {
  title: 'Nouveau mot de passe',
  robots: { index: false, follow: false },
};

export default async function ResetPage({ params }: PageProps<'/nouveau-mot-de-passe/[token]'>) {
  return (
    <div className="wrap pt-6 pb-[clamp(4rem,9vw,8rem)] md:pt-12">
      <Reset token={(await params).token} />
    </div>
  );
}
