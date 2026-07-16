import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { processImage, ACCEPTED_EXT } from '@/lib/image-processing';
import { writePublicSiteFile } from '@/lib/storage';
import { Role, AccountStatus } from '@/lib/constants';
import { randomUUID } from 'node:crypto';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX_BYTES = Number(process.env.MAX_UPLOAD_BYTES || 15_728_640);

/**
 * Upload ZONE PUBLIQUE du site.
 * - Stockage dans /public/images/site (visible par tout internet).
 * - La confirmation « aucun visage identifiable » est OBLIGATOIRE et vérifiée
 *   ici côté serveur (pas seulement via la case à cocher du client).
 * - EXIF supprimé comme pour la galerie (géolocalisation).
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
  const file = form.get('file');
  const slot = String(form.get('slot') || '').trim();
  const alt = String(form.get('alt') || '').trim();
  const faceFree = form.get('faceFreeConfirmed') === 'true';

  if (!(file instanceof File) || !slot || !alt) {
    return NextResponse.json({ error: 'Champs manquants (emplacement, description, image).' }, { status: 400 });
  }

  // Verrou métier : pas de confirmation, pas d'upload public.
  if (!faceFree) {
    return NextResponse.json(
      { error: 'Vous devez confirmer qu’aucun visage identifiable n’apparaît.' },
      { status: 422 },
    );
  }

  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: `Fichier trop volumineux (max ${(MAX_BYTES / 1_048_576).toFixed(0)} Mo).` },
      { status: 413 },
    );
  }

  const ext = (file.name.split('.').pop() || '').toLowerCase();
  if (!ACCEPTED_EXT.has(ext)) {
    return NextResponse.json({ error: 'Format non accepté.' }, { status: 415 });
  }

  try {
    const input = Buffer.from(await file.arrayBuffer());
    const processed = await processImage(input, file.type, file.name);

    // Renvoie un nom de fichier (local) ou une URL Blob publique (en ligne).
    const stored = await writePublicSiteFile(`${slot}-${randomUUID().slice(0, 8)}.jpg`, processed.full);

    await prisma.siteMedia.create({
      data: { slot, fileName: stored, alt, faceFreeConfirmed: true },
    });

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error('Upload site échoué', e);
    return NextResponse.json({ error: 'Traitement de l’image impossible.' }, { status: 500 });
  }
}
