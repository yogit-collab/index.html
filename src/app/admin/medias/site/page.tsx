import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/admin';
import { siteMediaSrc } from '@/lib/storage';
import { SiteMediaUploader } from '@/components/admin/site-media-uploader';
import { DeleteSiteMediaButton } from '@/components/admin/delete-site-media';
import { AlertTriangle, Globe } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function SiteMediaPage() {
  await requireAdmin();
  const medias = await prisma.siteMedia.findMany({ orderBy: { createdAt: 'desc' } });

  return (
    <div>
      <header className="mb-6">
        <h1 className="font-serif text-3xl text-ink">Images du site public</h1>
        <p className="mt-1 text-ink-soft">
          Ces images illustrent les pages publiques du site.
        </p>
      </header>

      {/* Bandeau d'avertissement permanent */}
      <div className="mb-8 flex items-start gap-3 rounded-2xl border-2 border-terracotta-300 bg-terracotta-50 p-5">
        <AlertTriangle className="mt-0.5 size-6 shrink-0 text-terracotta-600" />
        <div>
          <p className="font-semibold text-terracotta-800">
            Zone publique — aucun visage d’enfant ou de professeur.
          </p>
          <p className="mt-0.5 text-sm text-terracotta-700">
            Ces images sont visibles par tout internet. Utilisez uniquement des photos sans visage
            identifiable : locaux, cour, salles vides, matériel, détails, mains, silhouettes de dos.
          </p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <div>
          <h2 className="mb-3 font-serif text-xl text-ink">Ajouter une image</h2>
          <SiteMediaUploader />
        </div>

        <div>
          <h2 className="mb-3 flex items-center gap-2 font-serif text-xl text-ink">
            <Globe className="size-5 text-sage-600" /> Bibliothèque publique
          </h2>
          {medias.length === 0 ? (
            <p className="rounded-xl border border-sage-100 bg-white p-8 text-center text-sm text-ink-muted">
              Aucune image publique pour le moment.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {medias.map((m) => (
                <figure
                  key={m.id}
                  className="overflow-hidden rounded-xl border border-sage-100 bg-white shadow-soft"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={siteMediaSrc(m.fileName)}
                    alt={m.alt}
                    className="aspect-video w-full object-cover"
                  />
                  <figcaption className="space-y-1 p-3">
                    <p className="text-xs font-medium text-sage-700">{m.slot}</p>
                    <p className="line-clamp-2 text-xs text-ink-soft">{m.alt}</p>
                    <DeleteSiteMediaButton id={m.id} />
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
