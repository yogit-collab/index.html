/** Structure de navigation partagée (header + footer). Les libellés passent par i18n. */
export const primaryNav = [
  { href: '/notre-ecole', key: 'school' },
  { href: '/maternelle', key: 'maternelle' },
  { href: '/primaire', key: 'primaire' },
  { href: '/vie-scolaire', key: 'vieScolaire' },
  { href: '/calendrier', key: 'calendrier' },
  { href: '/actualites', key: 'actualites' },
  { href: '/faq', key: 'faq' },
  { href: '/contact', key: 'contact' },
] as const;

export const footerExplore = [
  { href: '/notre-ecole', key: 'school' },
  { href: '/maternelle', key: 'maternelle' },
  { href: '/primaire', key: 'primaire' },
  { href: '/vie-scolaire', key: 'vieScolaire' },
  { href: '/actualites', key: 'actualites' },
] as const;

export const footerPractical = [
  { href: '/calendrier', key: 'calendrier' },
  { href: '/faq', key: 'faq' },
  { href: '/contact', key: 'contact' },
  { href: '/preinscription', key: 'preinscription' },
  { href: '/galerie', key: 'galerie' },
] as const;
