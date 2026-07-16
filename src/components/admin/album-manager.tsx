'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  setPhotoHidden,
  deletePhoto,
  updatePhotoCaption,
  setAlbumAudience,
  publishAlbum,
  unpublishAlbum,
  deleteAlbum,
} from '@/app/admin/actions';
import { AlbumAudience, AlbumStatus, LEVELS } from '@/lib/constants';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Eye,
  EyeOff,
  Trash2,
  Check,
  Users,
  UserSquare2,
  Send,
  Undo2,
} from 'lucide-react';

type Photo = { id: string; caption: string | null; hidden: boolean };
type ParentOpt = { id: string; name: string; childClass: string | null };

// ---------- Grille de photos ----------

export function PhotoGrid({ photos }: { photos: Photo[] }) {
  if (photos.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-sage-200 bg-white p-8 text-center text-sm text-ink-muted">
        Aucune photo pour l’instant. Utilisez la zone d’upload ci-dessus.
      </p>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {photos.map((p) => (
        <PhotoCard key={p.id} photo={p} />
      ))}
    </div>
  );
}

function PhotoCard({ photo }: { photo: Photo }) {
  const [pending, start] = useTransition();
  const [caption, setCaption] = useState(photo.caption ?? '');
  const router = useRouter();

  return (
    <div className="overflow-hidden rounded-xl border border-sage-100 bg-white shadow-soft">
      <div className="relative aspect-square bg-sage-50">
        {/* Admin : la route media autorise l'affichage même si l'album est en
            brouillon ou la photo masquée. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`/api/media/${photo.id}?v=thumb`}
          alt={photo.caption || 'Photo'}
          className={`h-full w-full object-cover ${photo.hidden ? 'opacity-40 grayscale' : ''}`}
        />
        {photo.hidden && (
          <span className="absolute left-2 top-2 rounded bg-terracotta-600 px-2 py-0.5 text-[0.6rem] font-medium text-white">
            Masquée
          </span>
        )}
      </div>
      <div className="space-y-2 p-3">
        <div className="flex items-center gap-1">
          <Input
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            onBlur={() => {
              if (caption !== (photo.caption ?? '')) {
                start(() => updatePhotoCaption(photo.id, caption));
              }
            }}
            placeholder="Légende…"
            className="h-8 text-xs"
          />
        </div>
        <div className="flex items-center justify-between">
          <button
            type="button"
            disabled={pending}
            onClick={() => start(() => setPhotoHidden(photo.id, !photo.hidden))}
            className="inline-flex items-center gap-1 text-xs font-medium text-sage-700 hover:text-sage-900"
          >
            {photo.hidden ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />}
            {photo.hidden ? 'Réafficher' : 'Masquer'}
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => {
              if (confirm('Supprimer définitivement cette photo ?')) {
                start(() => {
                  deletePhoto(photo.id).then(() => router.refresh());
                });
              }
            }}
            className="text-ink-muted hover:text-destructive"
          >
            <Trash2 className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------- Éditeur d'audience (VERROU 2) ----------

export function AudienceEditor({
  albumId,
  audience,
  selectedClasses,
  selectedUserIds,
  parents,
}: {
  albumId: string;
  audience: string;
  selectedClasses: string[];
  selectedUserIds: string[];
  parents: ParentOpt[];
}) {
  const [mode, setMode] = useState(audience);
  const [classes, setClasses] = useState<string[]>(selectedClasses);
  const [userIds, setUserIds] = useState<string[]>(selectedUserIds);
  const [pending, start] = useTransition();
  const [saved, setSaved] = useState(false);

  function save() {
    setSaved(false);
    start(async () => {
      await setAlbumAudience(albumId, mode, classes, userIds);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    });
  }

  return (
    <div className="rounded-2xl border border-sage-100 bg-white p-6 shadow-soft">
      <h3 className="font-serif text-xl text-ink">Qui peut voir cet album ?</h3>
      <p className="mt-1 text-sm text-ink-soft">
        Choisissez explicitement l’audience. Rien n’est visible par héritage.
      </p>

      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={() => setMode(AlbumAudience.CLASSES)}
          className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium ${
            mode === AlbumAudience.CLASSES
              ? 'border-sage-500 bg-sage-50 text-sage-800'
              : 'border-sage-100 text-ink-soft'
          }`}
        >
          <Users className="size-4" /> Par classe
        </button>
        <button
          type="button"
          onClick={() => setMode(AlbumAudience.NAMED)}
          className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium ${
            mode === AlbumAudience.NAMED
              ? 'border-sage-500 bg-sage-50 text-sage-800'
              : 'border-sage-100 text-ink-soft'
          }`}
        >
          <UserSquare2 className="size-4" /> Parents nommés
        </button>
      </div>

      {mode === AlbumAudience.CLASSES ? (
        <div className="mt-5 flex flex-wrap gap-2">
          {LEVELS.map((lvl) => {
            const on = classes.includes(lvl);
            return (
              <button
                key={lvl}
                type="button"
                onClick={() =>
                  setClasses((prev) =>
                    on ? prev.filter((c) => c !== lvl) : [...prev, lvl],
                  )
                }
                className={`rounded-full border px-3 py-1.5 text-sm ${
                  on
                    ? 'border-sage-500 bg-sage-600 text-white'
                    : 'border-sage-200 bg-white text-ink-soft hover:bg-sage-50'
                }`}
              >
                {on && <Check className="mr-1 inline size-3.5" />}
                {lvl}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="mt-5 max-h-64 space-y-1.5 overflow-y-auto rounded-lg border border-sage-100 p-2">
          {parents.length === 0 && (
            <p className="p-3 text-sm text-ink-muted">Aucun parent approuvé pour le moment.</p>
          )}
          {parents.map((p) => {
            const on = userIds.includes(p.id);
            return (
              <label
                key={p.id}
                className="flex cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-sm hover:bg-sage-50"
              >
                <input
                  type="checkbox"
                  checked={on}
                  onChange={() =>
                    setUserIds((prev) =>
                      on ? prev.filter((id) => id !== p.id) : [...prev, p.id],
                    )
                  }
                  className="accent-sage-600"
                />
                <span className="text-ink">{p.name}</span>
                <span className="text-ink-muted">· {p.childClass || 'classe ?'}</span>
              </label>
            );
          })}
        </div>
      )}

      <div className="mt-5 flex items-center gap-3">
        <Button size="sm" onClick={save} disabled={pending}>
          {pending ? '…' : 'Enregistrer l’audience'}
        </Button>
        {saved && (
          <span className="inline-flex items-center gap-1 text-sm text-sage-700">
            <Check className="size-4" /> Enregistré
          </span>
        )}
      </div>
    </div>
  );
}

// ---------- Publication (récapitulatif + confirmation) ----------

export function PublishControls({
  albumId,
  status,
  photoCount,
  visibleCount,
  audienceLabel,
}: {
  albumId: string;
  status: string;
  photoCount: number;
  visibleCount: number;
  audienceLabel: string;
}) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const published = status === AlbumStatus.PUBLISHED;

  function onPublish() {
    const ok = confirm(
      `Publier ${photoCount} photo(s) dans cet album — visible par ${visibleCount} parent(s) approuvé(s) (${audienceLabel}).\n\nConfirmer la publication ?`,
    );
    if (!ok) return;
    setError(null);
    start(async () => {
      const res = await publishAlbum(albumId);
      if (!res?.ok) setError(res?.error || 'Publication impossible');
      else router.refresh();
    });
  }

  return (
    <div
      className={`rounded-2xl border p-6 shadow-soft ${
        published ? 'border-sage-200 bg-sage-50' : 'border-gold-200 bg-gold-200/10'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-serif text-xl text-ink">
            {published ? 'Album publié' : 'Album en brouillon'}
          </h3>
          <p className="mt-1 text-sm text-ink-soft">
            {published
              ? `Visible par ${visibleCount} parent(s) approuvé(s) · ${audienceLabel}`
              : 'Rien n’est visible tant que vous n’avez pas publié.'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {published ? (
            <Button
              variant="outline"
              size="sm"
              disabled={pending}
              onClick={() => start(() => unpublishAlbum(albumId))}
            >
              <Undo2 className="size-4" /> Repasser en brouillon
            </Button>
          ) : (
            <Button size="sm" disabled={pending} onClick={onPublish}>
              <Send className="size-4" /> Publier…
            </Button>
          )}
        </div>
      </div>
      {error && <p className="mt-3 text-sm text-destructive">{error}</p>}

      <div className="mt-5 border-t border-black/5 pt-4">
        <button
          type="button"
          disabled={pending}
          onClick={() => {
            if (confirm('Supprimer définitivement cet album et toutes ses photos ?')) {
              start(async () => {
                await deleteAlbum(albumId);
                router.push('/fr/admin/galerie');
              });
            }
          }}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-destructive hover:underline"
        >
          <Trash2 className="size-4" /> Supprimer l’album
        </button>
      </div>
    </div>
  );
}
