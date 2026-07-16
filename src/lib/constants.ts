/** Valeurs canoniques des champs « enum » (stockés en String côté SQLite). */

export const Role = {
  ADMIN: 'ADMIN',
  PARENT: 'PARENT',
} as const;

export const AccountStatus = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  SUSPENDED: 'SUSPENDED',
} as const;

export const AlbumStatus = {
  DRAFT: 'DRAFT',
  PUBLISHED: 'PUBLISHED',
} as const;

export const AlbumAudience = {
  CLASSES: 'CLASSES',
  NAMED: 'NAMED',
} as const;

export const CalendarType = {
  VACANCES: 'VACANCES',
  REUNION: 'REUNION',
  EVENEMENT: 'EVENEMENT',
} as const;

/** Niveaux proposés (maternelle + primaire). */
export const LEVELS = [
  'Petite section',
  'Moyenne section',
  'Grande section',
  'CP',
  'CE1',
  'CE2',
  'CM1',
  'CM2',
] as const;

export const SETTINGS_KEYS = {
  ACCESS_REQUEST_FORM_ENABLED: 'accessRequestFormEnabled',
} as const;
