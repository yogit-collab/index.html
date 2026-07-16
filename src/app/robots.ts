import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const base = 'https://ecole-les-rosiers.ma';
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        // La galerie privée et l'admin ne doivent JAMAIS être indexés.
        disallow: [
          '/api/',
          '/fr/galerie',
          '/ar/galerie',
          '/en/galerie',
          '/fr/admin',
          '/ar/admin',
          '/en/admin',
          '/admin',
        ],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
