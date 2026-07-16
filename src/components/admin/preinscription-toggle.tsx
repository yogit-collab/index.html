'use client';

import { useTransition } from 'react';
import { togglePreinscriptionHandled } from '@/app/admin/actions';
import { Check, RotateCcw } from 'lucide-react';

export function PreinscriptionToggle({ id, handled }: { id: string; handled: boolean }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => start(() => togglePreinscriptionHandled(id, !handled))}
      className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm font-medium transition-colors ${
        handled
          ? 'border-sage-100 text-ink-muted hover:bg-sage-50'
          : 'border-sage-300 bg-sage-600 text-white hover:bg-sage-700'
      }`}
    >
      {handled ? (
        <>
          <RotateCcw className="size-4" /> Rouvrir
        </>
      ) : (
        <>
          <Check className="size-4" /> Marquer traitée
        </>
      )}
    </button>
  );
}
