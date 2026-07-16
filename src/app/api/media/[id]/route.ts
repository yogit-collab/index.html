import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { resolvePhotoForUser } from '@/lib/gallery-access';
import { readPrivateFile } from '@/lib/storage';

// Cette route ne doit jamais être mise en cache/pré-rendue.
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * Sert une photo PRIVÉE après vérification des TROIS VERROUS côté serveur.
 *
 * Toute condition non remplie -> 404 (jamais 403), pour ne rien révéler de
 * l'existence du fichier. Les en-têtes interdisent toute mise en cache CDN.
 *
 * Query ?v=thumb pour la vignette, sinon l'image complète.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  // Réponse 404 opaque et identique dans tous les cas d'échec.
  const notFound = () =>
    new NextResponse('Not found', {
      status: 404,
      headers: {
        'Cache-Control': 'private, no-store, max-age=0, must-revalidate',
        'Content-Type': 'text/plain; charset=utf-8',
      },
    });

  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return notFound();

  const variant = request.nextUrl.searchParams.get('v') === 'thumb' ? 'thumb' : 'full';

  // Les trois verrous sont contrôlés ici, à chaque requête.
  const photo = await resolvePhotoForUser(params.id, userId, variant);
  if (!photo) return notFound();

  const storageKey = variant === 'thumb' ? photo.thumbKey : photo.storageKey;
  const buffer = await readPrivateFile(storageKey);
  if (!buffer) return notFound();

  // Détermine le type via l'extension (les fichiers stockés sont jpg/webp).
  const contentType = storageKey.endsWith('.webp')
    ? 'image/webp'
    : storageKey.endsWith('.png')
      ? 'image/png'
      : 'image/jpeg';

  return new NextResponse(buffer as unknown as BodyInit, {
    status: 200,
    headers: {
      'Content-Type': contentType,
      // Pas de mise en cache CDN — cache privé navigateur uniquement, sans stockage.
      'Cache-Control': 'private, no-store, max-age=0, must-revalidate',
      'X-Content-Type-Options': 'nosniff',
      'X-Robots-Tag': 'noindex, noimageindex, nofollow',
      'Content-Disposition': 'inline',
    },
  });
}
