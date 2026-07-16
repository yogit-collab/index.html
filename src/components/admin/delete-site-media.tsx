'use client';

import { useTransition } from 'react';
import { deleteSiteMedia } from '@/app/admin/actions';
import { Trash2 } from 'lucide-react';

export function DeleteSiteMediaButton({ id }: { id: string }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        if (confirm('Retirer cette image de la bibliothèque publique ?')) {
          start(() => deleteSiteMedia(id));
        }
      }}
      className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted hover:text-destructive"
    >
      <Trash2 className="size-3.5" /> Retirer
    </button>
  );
}
