import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { processImage, ACCEPTED_EXT } from '@/lib/image-processing';
import { writePrivateFile } from '@/lib/storage';
import { Role, AccountStatus } from '@/lib/constants';
import { randomUUID } from 'node:crypto';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX_BYTES = Number(process.env.MAX_UPLOAD_BYTES || 15_728_640);

/**
 * Upload GALERIE PRIVÉE (admin).
 * - Traite UNE photo par requête (le client envoie les fichiers en parallèle,
 *   ce qui permet barre de progression et reprise si une photo échoue).
 * - Les photos arrivent TOUJOURS dans un album en brouillon.
 * - Compression + vignette + suppression EXIF, stockage hors /public.
 */
export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (
    !session?.user ||
    session.user.role !== Role.ADMIN ||
    session.user.status !== AccountStatus.APPROVED
  ) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 403 });
  }

  const form = await request.formData();
  const albumId = String(form.get('albumId') || '');
  const file = form.get('file');

  if (!albumId || !(file instanceof File)) {
    return NextResponse.json({ error: 'Requête invalide' }, { status: 400 });
  }

  const album = await prisma.album.findUnique({ where: { id: albumId } });
  if (!album) {
    return NextResponse.json({ error: 'Album introuvable' }, { status: 404 });
  }

  // Vérification de la taille.
  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: `Fichier trop volumineux (max ${(MAX_BYTES / 1_048_576).toFixed(0)} Mo).` },
      { status: 413 },
    );
  }

  // Vérification de l'extension / type.
  const ext = (file.name.split('.').pop() || '').toLowerCase();
  if (!ACCEPTED_EXT.has(ext)) {
    return NextResponse.json(
      { error: 'Format non accepté (jpg, png, webp, heic).' },
      { status: 415 },
    );
  }

  try {
    const input = Buffer.from(await file.arrayBuffer());
    const processed = await processImage(input, file.type, file.name);

    const uid = randomUUID();
    // writePrivateFile renvoie la clé à persister : chemin local OU URL Blob.
    const storedFull = await writePrivateFile(`${albumId}/${uid}.jpg`, processed.full);
    const storedThumb = await writePrivateFile(`${albumId}/${uid}.thumb.jpg`, processed.thumb);

    const count = await prisma.photo.count({ where: { albumId } });
    const photo = await prisma.photo.create({
      data: {
        albumId,
        storageKey: storedFull,
        thumbKey: storedThumb,
        width: processed.width,
        height: processed.height,
        order: count,
        // hidden = false par défaut, mais l'album reste en brouillon :
        // rien n'est visible tant que l'album n'est pas publié (Verrou 2).
      },
    });

    return NextResponse.json({ ok: true, photoId: photo.id });
  } catch (e) {
    console.error('Upload galerie échoué', e);
    return NextResponse.json({ error: 'Traitement de l’image impossible.' }, { status: 500 });
  }
}
