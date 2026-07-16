import type { MetadataRoute } from 'next';
import { locales } from '@/i18n/routing';

const PUBLIC_PATHS = [
  '',
  '/notre-ecole',
  '/maternelle',
  '/primaire',
  '/vie-scolaire',
  '/calendrier',
  '/actualites',
  '/faq',
  '/contact',
  '/preinscription',
  '/confidentialite',
];

// La galerie et l'admin sont volontairement EXCLUS du sitemap.
export default function sitemap(): MetadataRoute.Sitemap {
  const base = 'https://ecole-les-rosiers.ma';
  const entries: MetadataRoute.Sitemap = [];

  for (const path of PUBLIC_PATHS) {
    const languages: Record<string, string> = {};
    for (const l of locales) languages[l] = `${base}/${l}${path}`;
    for (const l of locales) {
      entries.push({
        url: `${base}/${l}${path}`,
        lastModified: new Date(),
        changeFrequency: 'monthly',
        priority: path === '' ? 1 : 0.7,
        alternates: { languages },
      });
    }
  }

  return entries;
}
