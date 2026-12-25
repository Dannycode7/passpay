import { preview, size } from '@/lib/og';
import { getServices } from '@/lib/server';

export { size };
export const alt = 'PassPay, des abonnements prêts à l’emploi';
export const contentType = 'image/png';

export default async function Image() {
  const services = await getServices();
  return preview({
    lines: ['Des abonnements', 'prêts à l’emploi'],
    foot: 'Payés par Mobile Money',
    passes: services.slice(0, 3),
  });
}
