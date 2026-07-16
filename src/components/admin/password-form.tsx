'use client';

import { useState, useTransition } from 'react';
import { changeOwnPassword } from '@/app/admin/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CheckCircle2 } from 'lucide-react';

export function PasswordForm() {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  return (
    <form
      action={(fd) =>
        start(async () => {
          setError(null);
          setDone(false);
          const res = await changeOwnPassword(fd);
          if (res?.ok) {
            setDone(true);
            (document.getElementById('pw-form') as HTMLFormElement)?.reset();
          } else {
            setError(res?.error || 'Erreur');
          }
        })
      }
      id="pw-form"
      className="max-w-md rounded-2xl border border-sage-100 bg-white p-6 shadow-soft"
    >
      <div className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="pw-current">Mot de passe actuel</Label>
          <Input id="pw-current" name="current" type="password" required autoComplete="current-password" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="pw-next">Nouveau mot de passe (8 caractères min.)</Label>
          <Input id="pw-next" name="next" type="password" required minLength={8} autoComplete="new-password" />
        </div>
      </div>
      {error && <p className="mt-4 text-sm text-destructive">{error}</p>}
      {done && (
        <p className="mt-4 inline-flex items-center gap-1.5 text-sm text-sage-700">
          <CheckCircle2 className="size-4" /> Mot de passe mis à jour.
        </p>
      )}
      <div className="mt-5">
        <Button type="submit" disabled={pending}>
          {pending ? '…' : 'Changer le mot de passe'}
        </Button>
      </div>
    </form>
  );
}
