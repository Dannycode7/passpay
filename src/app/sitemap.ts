import type { MetadataRoute } from 'next';
import { getServices, SITE_URL } from '@/lib/server';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const services = await getServices();
  return [
    { url: SITE_URL, priority: 1 },
    ...services.map(({ slug }) => ({ url: `${SITE_URL}/abonnement/${slug}`, priority: 0.8 })),
    ...['aide', 'conditions', 'confidentialite'].map((page) => ({
      url: `${SITE_URL}/${page}`,
      priority: 0.3,
    })),
  ];
}
