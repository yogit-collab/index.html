import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/admin';
import { AlbumAudience, AccountStatus } from '@/lib/constants';
import { GalleryUploader } from '@/components/admin/gallery-uploader';
import {
  PhotoGrid,
  AudienceEditor,
  PublishControls,
} from '@/components/admin/album-manager';
import { ArrowLeft } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AlbumDetailPage({
  params,
}: {
  params: { albumId: string };
}) {
  await requireAdmin();
  const album = await prisma.album.findUnique({
    where: { id: params.albumId },
    include: {
      photos: { orderBy: { order: 'asc' } },
      classes: true,
      namedUsers: true,
    },
  });
  if (!album) notFound();

  // Parents approuvés (pour l'audience nominative).
  const parents = await prisma.user.findMany({
    where: { role: 'PARENT', status: AccountStatus.APPROVED },
    select: { id: true, name: true, childClass: true },
    orderBy: { name: 'asc' },
  });

  // Nombre de parents qui verront réellement l'album (verrous 1 & 2).
  const selectedClasses = album.classes.map((c) => c.className);
  const selectedUserIds = album.namedUsers.map((u) => u.userId);
  let visibleCount = 0;
  let audienceLabel = 'audience non définie';
  if (album.audience === AlbumAudience.CLASSES && selectedClasses.length) {
    visibleCount = await prisma.user.count({
      where: {
        role: 'PARENT',
        status: AccountStatus.APPROVED,
        childClass: { in: selectedClasses },
      },
    });
    audienceLabel = `classes : ${selectedClasses.join(', ')}`;
  } else if (album.audience === AlbumAudience.NAMED && selectedUserIds.length) {
    visibleCount = await prisma.user.count({
      where: { id: { in: selectedUserIds }, status: AccountStatus.APPROVED },
    });
    audienceLabel = `${selectedUserIds.length} parent(s) nommé(s)`;
  }

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/fr/admin/galerie"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-sage-700 hover:text-sage-900"
        >
          <ArrowLeft className="size-4" /> Tous les albums
        </Link>
        <h1 className="mt-3 font-serif text-3xl text-ink">{album.title}</h1>
        {album.description && <p className="mt-1 text-ink-soft">{album.description}</p>}
      </div>

      {/* Upload */}
      <section>
        <h2 className="mb-3 font-serif text-xl text-ink">Ajouter des photos</h2>
        <GalleryUploader albumId={album.id} />
      </section>

      {/* Photos */}
      <section>
        <h2 className="mb-3 font-serif text-xl text-ink">
          Photos <span className="text-sm font-normal text-ink-muted">({album.photos.length})</span>
        </h2>
        <PhotoGrid photos={album.photos} />
      </section>

      {/* Audience */}
      <AudienceEditor
        albumId={album.id}
        audience={album.audience}
        selectedClasses={selectedClasses}
        selectedUserIds={selectedUserIds}
        parents={parents}
      />

      {/* Publication */}
      <PublishControls
        albumId={album.id}
        status={album.status}
        photoCount={album.photos.length}
        visibleCount={visibleCount}
        audienceLabel={audienceLabel}
      />
    </div>
  );
}
