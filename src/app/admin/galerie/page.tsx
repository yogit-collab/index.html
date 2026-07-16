import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/admin';
import { AlbumStatus, AlbumAudience, AccountStatus } from '@/lib/constants';
import { CreateAlbumForm } from '@/components/admin/create-album-form';
import { Images, Users, Eye, FileEdit, ArrowRight } from 'lucide-react';

export const dynamic = 'force-dynamic';

/** Compte combien de parents approuvés peuvent voir un album (verrous 1 & 2). */
async function accessCount(album: {
  audience: string;
  classes: { className: string }[];
  namedUsers: { userId: string }[];
}) {
  if (album.audience === AlbumAudience.CLASSES) {
    if (album.classes.length === 0) return 0;
    return prisma.user.count({
      where: {
        role: 'PARENT',
        status: AccountStatus.APPROVED,
        childClass: { in: album.classes.map((c) => c.className) },
      },
    });
  }
  // NAMED : on ne compte que les parents encore approuvés.
  if (album.namedUsers.length === 0) return 0;
  return prisma.user.count({
    where: {
      id: { in: album.namedUsers.map((u) => u.userId) },
      status: AccountStatus.APPROVED,
    },
  });
}

export default async function AdminGaleriePage() {
  await requireAdmin();
  const albums = await prisma.album.findMany({
    orderBy: { updatedAt: 'desc' },
    include: {
      classes: true,
      namedUsers: true,
      _count: { select: { photos: true } },
    },
  });

  const withCounts = await Promise.all(
    albums.map(async (a) => ({ album: a, count: await accessCount(a) })),
  );

  return (
    <div>
      <header className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-ink">Galerie privée</h1>
          <p className="mt-1 text-ink-soft">
            Les photos arrivent toujours dans un album en brouillon. Rien n’est visible tant que
            vous n’avez pas publié.
          </p>
        </div>
        <CreateAlbumForm />
      </header>

      {albums.length === 0 ? (
        <div className="rounded-2xl border border-sage-100 bg-white p-12 text-center shadow-soft">
          <Images className="mx-auto size-10 text-sage-300" />
          <p className="mt-4 text-ink-soft">Aucun album pour le moment.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {withCounts.map(({ album, count }) => {
            const published = album.status === AlbumStatus.PUBLISHED;
            return (
              <Link
                key={album.id}
                href={`/fr/admin/galerie/${album.id}`}
                className="group rounded-2xl border border-sage-100 bg-white p-6 shadow-soft transition-shadow hover:shadow-lift"
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${
                      published
                        ? 'bg-sage-50 text-sage-700 ring-sage-100'
                        : 'bg-gold-200/40 text-gold-500 ring-gold-200'
                    }`}
                  >
                    {published ? <Eye className="size-3.5" /> : <FileEdit className="size-3.5" />}
                    {published ? 'Publié' : 'Brouillon'}
                  </span>
                  <ArrowRight className="size-4 text-sage-300 transition-transform group-hover:translate-x-1" />
                </div>
                <h2 className="mt-4 font-serif text-xl text-ink">{album.title}</h2>
                {album.description && (
                  <p className="mt-1 line-clamp-1 text-sm text-ink-soft">{album.description}</p>
                )}
                <div className="mt-4 flex items-center gap-4 text-sm text-ink-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <Images className="size-4" /> {album._count.photos} photos
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="size-4" /> {count} parent{count > 1 ? 's' : ''} y ont accès
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
