'use client';

import { useState, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { UploadCloud, RefreshCw, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

type Item = {
  id: string;
  file: File;
  status: 'queued' | 'uploading' | 'done' | 'error';
  error?: string;
};

const ACCEPT = '.jpg,.jpeg,.png,.webp,.heic,.heif,image/*';

export function GalleryUploader({ albumId }: { albumId: string }) {
  const [items, setItems] = useState<Item[]>([]);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const uploadOne = useCallback(
    async (item: Item) => {
      setItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, status: 'uploading', error: undefined } : i)),
      );
      try {
        const fd = new FormData();
        fd.append('albumId', albumId);
        fd.append('file', item.file);
        const res = await fetch('/api/admin/gallery/upload', { method: 'POST', body: fd });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error || 'Échec de l’upload');
        }
        setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, status: 'done' } : i)));
      } catch (e) {
        setItems((prev) =>
          prev.map((i) =>
            i.id === item.id
              ? { ...i, status: 'error', error: (e as Error).message }
              : i,
          ),
        );
      }
    },
    [albumId],
  );

  const addFiles = useCallback(
    (files: FileList | File[]) => {
      const newItems: Item[] = Array.from(files).map((file) => ({
        id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2)}`,
        file,
        status: 'queued',
      }));
      setItems((prev) => [...prev, ...newItems]);
      // Upload en arrière-plan, en parallèle (le serveur traite une photo/req).
      newItems.forEach((item) => void uploadOne(item));
    },
    [uploadOne],
  );

  const doneCount = items.filter((i) => i.status === 'done').length;
  const errorCount = items.filter((i) => i.status === 'error').length;
  const busy = items.some((i) => i.status === 'uploading' || i.status === 'queued');

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-10 text-center transition-colors ${
          dragging ? 'border-sage-500 bg-sage-50' : 'border-sage-200 bg-white hover:bg-sage-50'
        }`}
      >
        <UploadCloud className="size-9 text-sage-500" />
        <p className="mt-3 font-medium text-ink">Glissez vos photos ici ou cliquez pour choisir</p>
        <p className="mt-1 text-sm text-ink-muted">
          jpg, png, webp, heic — plusieurs dizaines à la fois. EXIF supprimé automatiquement.
        </p>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT}
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) addFiles(e.target.files);
            e.target.value = '';
          }}
        />
      </div>

      {items.length > 0 && (
        <div className="mt-5">
          <div className="mb-3 flex items-center justify-between text-sm">
            <span className="text-ink-soft">
              {doneCount}/{items.length} envoyées
              {errorCount > 0 && (
                <span className="text-destructive"> · {errorCount} en échec</span>
              )}
            </span>
            {!busy && (
              <button
                type="button"
                onClick={() => router.refresh()}
                className="font-medium text-sage-700 hover:text-sage-900"
              >
                Actualiser les vignettes
              </button>
            )}
          </div>
          <ul className="max-h-56 space-y-2 overflow-y-auto pe-1">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-sage-100 bg-white px-3 py-2 text-sm"
              >
                <span className="min-w-0 flex-1 truncate text-ink-soft">{item.file.name}</span>
                {item.status === 'uploading' && <Loader2 className="size-4 animate-spin text-sage-500" />}
                {item.status === 'queued' && <span className="text-xs text-ink-muted">en file…</span>}
                {item.status === 'done' && <CheckCircle2 className="size-4 text-sage-600" />}
                {item.status === 'error' && (
                  <button
                    type="button"
                    onClick={() => uploadOne(item)}
                    title={item.error}
                    className="inline-flex items-center gap-1 text-xs font-medium text-destructive hover:underline"
                  >
                    <AlertCircle className="size-4" />
                    Réessayer <RefreshCw className="size-3" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
