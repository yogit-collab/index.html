import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

// Le middleware gère uniquement la localisation (préfixe de langue, détection).
// La protection réelle des zones privées (/galerie, /admin) est faite côté
// serveur dans les layouts et dans /api/media/[id] — jamais uniquement ici.
export default createMiddleware(routing);

export const config = {
  // Exclut l'API, l'admin (français uniquement, hors i18n), les assets
  // statiques et les fichiers avec extension.
  matcher: ['/((?!api|admin|_next|_vercel|.*\\..*).*)'],
};
