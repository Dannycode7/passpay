import { Wallet } from '@/components/account/wallet';
import { getServices } from '@/lib/server';

export default async function WalletPage() {
  return <Wallet services={await getServices()} />;
}
