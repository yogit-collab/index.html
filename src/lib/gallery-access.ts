import { prisma } from './prisma';

/**
 * LES TROIS VERROUS — vérification côté serveur, à chaque requête.
 * ---------------------------------------------------------------
 * Cette fonction est le point de contrôle unique pour servir une photo privée.
 * Elle renvoie les infos de la photo UNIQUEMENT si les trois verrous sont ouverts.
 * Sinon elle renvoie `null` — l'appelant DOIT répondre 404 (jamais 403),
 * pour ne rien révéler de l'existence du fichier.
 *
 * VERROU 1 — Le compte : l'utilisateur existe, rôle PARENT|ADMIN, statut APPROVED.
 * VERROU 2 — L'album   : album PUBLISHED, et l'utilisateur fait partie de l'audience.
 * VERROU 3 — La photo  : la photo n'est pas masquée (hidden = false).
 *
 * L'admin (rôle ADMIN, approuvé) peut voir toutes les photos, y compris les
 * brouillons et les photos masquées, car c'est lui qui pilote la modération.
 */

export interface ResolvedPhoto {
  id: string;
  storageKey: string;
  thumbKey: string;
  albumId: string;
}

export async function resolvePhotoForUser(
  photoId: string,
  userId: string | undefined | null,
  variant: 'full' | 'thumb' = 'full',
): Promise<ResolvedPhoto | null> {
  if (!photoId || !userId) return null;

  // Charge l'utilisateur et la photo en parallèle.
  const [user, photo] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, role: true, status: true, childClass: true },
    }),
    prisma.photo.findUnique({
      where: { id: photoId },
      select: {
        id: true,
        storageKey: true,
        thumbKey: true,
        hidden: true,
        albumId: true,
        album: {
          select: {
            id: true,
            status: true,
            audience: true,
            classes: { select: { className: true } },
            namedUsers: { select: { userId: true } },
          },
        },
      },
    }),
  ]);

  // VERROU 1 — le compte doit exister.
  if (!user) return null;
  if (!photo || !photo.album) return null;

  // --- Cas ADMIN : accès total pour la modération (compte doit être approuvé). ---
  if (user.role === 'ADMIN' && user.status === 'APPROVED') {
    return {
      id: photo.id,
      storageKey: photo.storageKey,
      thumbKey: photo.thumbKey,
      albumId: photo.albumId,
    };
  }

  // --- Cas PARENT : les trois verrous doivent TOUS être ouverts. ---

  // VERROU 1 — le compte doit être approuvé (ni en attente, ni suspendu).
  if (user.status !== 'APPROVED') return null;

  // VERROU 3 — la photo ne doit pas être masquée.
  if (photo.hidden) return null;

  // VERROU 2 — l'album doit être publié.
  if (photo.album.status !== 'PUBLISHED') return null;

  // VERROU 2 (suite) — l'utilisateur doit appartenir à l'audience de l'album.
  const inAudience =
    photo.album.audience === 'CLASSES'
      ? Boolean(
          user.childClass &&
            photo.album.classes.some((c) => c.className === user.childClass),
        )
      : photo.album.namedUsers.some((u) => u.userId === user.id);

  if (!inAudience) return null;

  return {
    id: photo.id,
    storageKey: photo.storageKey,
    thumbKey: photo.thumbKey,
    albumId: photo.albumId,
  };
}

/**
 * Liste les albums visibles par un parent approuvé (pour la page /galerie).
 * Applique les mêmes verrous 1 & 2. Les photos masquées sont exclues au rendu.
 */
export async function listAlbumsForUser(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, role: true, status: true, childClass: true },
  });
  if (!user || user.status !== 'APPROVED') return [];

  if (user.role === 'ADMIN') {
    return prisma.album.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: { publishedAt: 'desc' },
      include: { photos: { where: { hidden: false }, orderBy: { order: 'asc' } } },
    });
  }

  return prisma.album.findMany({
    where: {
      status: 'PUBLISHED',
      OR: [
        user.childClass
          ? { audience: 'CLASSES', classes: { some: { className: user.childClass } } }
          : { id: '__none__' },
        { audience: 'NAMED', namedUsers: { some: { userId: user.id } } },
      ],
    },
    orderBy: { publishedAt: 'desc' },
    include: { photos: { where: { hidden: false }, orderBy: { order: 'asc' } } },
  });
}
