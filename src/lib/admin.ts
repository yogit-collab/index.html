import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from './auth';
import { Role, AccountStatus } from './constants';

/**
 * Garde d'accès admin, à appeler en tête de chaque page/route /admin.
 * Renvoie la session si et seulement si l'utilisateur est ADMIN approuvé.
 * Sinon, redirige vers la connexion (jamais de contenu admin exposé).
 */
export async function requireAdmin(locale = 'fr') {
  const session = await getServerSession(authOptions);
  if (
    !session?.user ||
    session.user.role !== Role.ADMIN ||
    session.user.status !== AccountStatus.APPROVED
  ) {
    redirect(`/${locale}/galerie/connexion`);
  }
  return session;
}
