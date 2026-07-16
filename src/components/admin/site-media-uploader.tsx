'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input, Select } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { UploadCloud, Loader2, CheckCircle2 } from 'lucide-react';

const SLOTS = [
  { value: 'hero-accueil', label: 'Accueil — image principale (hero)' },
  { value: 'accueil-maternelle', label: 'Accueil — carte maternelle' },
  { value: 'accueil-primaire', label: 'Accueil — carte primaire' },
  { value: 'notre-ecole', label: 'Notre école' },
  { value: 'maternelle', label: 'Page maternelle' },
  { value: 'primaire', label: 'Page primaire' },
  { value: 'vie-scolaire', label: 'Vie scolaire' },
  { value: 'actualite', label: 'Illustration d’actualité' },
  { value: 'autre', label: 'Autre' },
];

export function SiteMediaUploader() {
  const [confirmed, setConfirmed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const router = useRouter();

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    if (!confirmed) {
      setError('Vous devez confirmer qu’aucun visage identifiable n’apparaît.');
      return;
    }
    const fd = new FormData(e.currentTarget);
    fd.set('faceFreeConfirmed', 'true');
    setLoading(true);
    try {
      const res = await fetch('/api/admin/site-media/upload', { method: 'POST', body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Échec');
      setSuccess(true);
      formRef.current?.reset();
      setConfirmed(false);
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} className="rounded-2xl border border-sage-100 bg-white p-6 shadow-soft">
      <div className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="sm-slot">Où sera utilisée cette image ?</Label>
          <Select id="sm-slot" name="slot" required defaultValue="">
            <option value="" disabled>
              Choisir un emplacement
            </option>
            {SLOTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="sm-alt">Description de l’image (texte alternatif)</Label>
          <Input id="sm-alt" name="alt" required placeholder="Ex : La cour de récréation vue de l’entrée" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="sm-file">Image (jpg, png, webp, heic)</Label>
          <input
            id="sm-file"
            name="file"
            type="file"
            accept=".jpg,.jpeg,.png,.webp,.heic,.heif,image/*"
            required
            className="block w-full text-sm text-ink-soft file:mr-4 file:rounded-md file:border-0 file:bg-sage-600 file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-sage-700"
          />
        </div>
      </div>

      <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl border-2 border-terracotta-200 bg-terracotta-50 p-4 text-sm">
        <input
          type="checkbox"
          checked={confirmed}
          onChange={(e) => setConfirmed(e.target.checked)}
          className="mt-0.5 size-4 accent-terracotta-600"
        />
        <span className="font-medium text-terracotta-800">
          Je confirme qu’aucun visage identifiable n’apparaît sur cette image.
        </span>
      </label>

      {error && <p className="mt-4 text-sm text-destructive">{error}</p>}
      {success && (
        <p className="mt-4 inline-flex items-center gap-1.5 text-sm text-sage-700">
          <CheckCircle2 className="size-4" /> Image ajoutée à la bibliothèque publique.
        </p>
      )}

      <div className="mt-5">
        <Button type="submit" disabled={loading || !confirmed}>
          {loading ? <Loader2 className="size-4 animate-spin" /> : <UploadCloud className="size-4" />}
          {loading ? 'Envoi…' : 'Téléverser l’image publique'}
        </Button>
      </div>
    </form>
  );
}
