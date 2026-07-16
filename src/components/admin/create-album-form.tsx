'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { createAlbum } from '@/app/admin/actions';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, X } from 'lucide-react';

export function CreateAlbumForm() {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();

  if (!open) {
    return (
      <Button onClick={() => setOpen(true)}>
        <Plus className="size-4" /> Nouvel album
      </Button>
    );
  }

  return (
    <form
      action={(fd) =>
        start(async () => {
          setError(null);
          const res = await createAlbum(fd);
          if (res?.ok && res.albumId) {
            router.push(`/fr/admin/galerie/${res.albumId}`);
          } else {
            setError(res?.error || 'Erreur');
          }
        })
      }
      className="rounded-2xl border border-sage-100 bg-white p-6 shadow-soft"
    >
      <div className="flex items-center justify-between">
        <h3 className="font-serif text-xl text-ink">Nouvel album</h3>
        <button type="button" onClick={() => setOpen(false)} className="text-ink-muted hover:text-ink">
          <X className="size-5" />
        </button>
      </div>
      {error && <p className="mt-3 text-sm text-destructive">{error}</p>}
      <div className="mt-4 space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="al-title">Titre de l’album</Label>
          <Input id="al-title" name="title" placeholder="Ex : Sortie ferme — CP" required />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="al-desc">Description (facultatif)</Label>
          <Textarea id="al-desc" name="description" rows={2} />
        </div>
      </div>
      <p className="mt-3 text-xs text-ink-muted">
        L’album sera créé en <strong>brouillon</strong>. Vous ajouterez les photos et définirez
        qui peut le voir avant toute publication.
      </p>
      <div className="mt-5">
        <Button type="submit" disabled={pending}>
          {pending ? '…' : 'Créer et ajouter des photos'}
        </Button>
      </div>
    </form>
  );
}
