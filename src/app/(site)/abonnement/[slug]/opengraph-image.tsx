import { fitName } from '@/lib/fit';
import { formatPrice } from '@/lib/format';
import { preview, size } from '@/lib/og';
import { getServices } from '@/lib/server';

export { size };
export const alt = 'Le pass et son prix';
export const contentType = 'image/png';

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const services = await getServices();
  const service = services.find((one) => one.slug === slug);
  if (!service) {
    return preview({
      lines: ['Des abonnements', 'prêts à l’emploi'],
      foot: 'Payés par Mobile Money',
      passes: services.slice(0, 3),
    });
  }
  const lowest = Math.min(...service.plans.map(({ priceCents }) => priceCents));
  return preview({
    lines: fitName(service.name).lines,
    foot: `Dès ${formatPrice(lowest)}, payé par Mobile Money`,
    passes: [service],
  });
}
