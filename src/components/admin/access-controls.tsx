'use client';

import { useState, useTransition } from 'react';
import {
  setUserStatus,
  deleteUser,
  toggleAccessRequestForm,
  createParentAccount,
} from '@/app/admin/actions';
import { AccountStatus } from '@/lib/constants';
import { Button } from '@/components/ui/button';
import { Input, Select } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { LEVELS } from '@/lib/constants';
import { Check, Ban, RotateCcw, Trash2, UserPlus, X } from 'lucide-react';

export function UserActions({ userId, status }: { userId: string; status: string }) {
  const [pending, start] = useTransition();

  return (
    <div className="flex flex-wrap gap-2">
      {status !== AccountStatus.APPROVED && (
        <Button
          size="sm"
          disabled={pending}
          onClick={() => start(() => setUserStatus(userId, AccountStatus.APPROVED))}
        >
          <Check className="size-4" /> Approuver
        </Button>
      )}
      {status === AccountStatus.APPROVED && (
        <Button
          size="sm"
          variant="outline"
          disabled={pending}
          onClick={() => start(() => setUserStatus(userId, AccountStatus.SUSPENDED))}
        >
          <Ban className="size-4" /> Suspendre
        </Button>
      )}
      {status === AccountStatus.SUSPENDED && (
        <Button
          size="sm"
          variant="outline"
          disabled={pending}
          onClick={() => start(() => setUserStatus(userId, AccountStatus.APPROVED))}
        >
          <RotateCcw className="size-4" /> Réactiver
        </Button>
      )}
      <Button
        size="sm"
        variant="ghost"
        disabled={pending}
        onClick={() => {
          if (confirm('Supprimer définitivement ce compte ?')) {
            start(() => deleteUser(userId));
          }
        }}
        className="text-destructive hover:bg-destructive/5"
      >
        <Trash2 className="size-4" />
      </Button>
    </div>
  );
}

export function FormToggle({ enabled }: { enabled: boolean }) {
  const [on, setOn] = useState(enabled);
  const [pending, start] = useTransition();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      disabled={pending}
      onClick={() => {
        const next = !on;
        setOn(next);
        start(() => toggleAccessRequestForm(next));
      }}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
        on ? 'bg-sage-600' : 'bg-sage-200'
      }`}
    >
      <span
        className={`inline-block size-5 transform rounded-full bg-white shadow transition-transform ${
          on ? 'translate-x-5' : 'translate-x-0.5'
        }`}
      />
    </button>
  );
}

export function CreateAccountForm() {
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  if (!open) {
    return (
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        <UserPlus className="size-4" /> Créer un compte parent
      </Button>
    );
  }

  return (
    <form
      action={(fd) =>
        start(async () => {
          setError(null);
          const res = await createParentAccount(fd);
          if (res?.ok) {
            setOpen(false);
          } else {
            setError(res?.error || 'Erreur');
          }
        })
      }
      className="rounded-xl border border-sage-100 bg-white p-5 shadow-soft"
    >
      <div className="flex items-center justify-between">
        <h3 className="font-serif text-lg text-ink">Nouveau compte parent</h3>
        <button type="button" onClick={() => setOpen(false)} className="text-ink-muted hover:text-ink">
          <X className="size-5" />
        </button>
      </div>
      {error && <p className="mt-3 text-sm text-destructive">{error}</p>}
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="ca-name">Nom du parent</Label>
          <Input id="ca-name" name="name" required />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="ca-email">E-mail</Label>
          <Input id="ca-email" name="email" type="email" required />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="ca-childName">Nom de l’enfant</Label>
          <Input id="ca-childName" name="childName" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="ca-childClass">Classe</Label>
          <Select id="ca-childClass" name="childClass" defaultValue="">
            <option value="">—</option>
            {LEVELS.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </Select>
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="ca-password">Mot de passe provisoire (8 car. min.)</Label>
          <Input id="ca-password" name="password" type="text" required minLength={8} />
        </div>
      </div>
      <label className="mt-4 flex items-center gap-2 text-sm text-ink-soft">
        <input type="checkbox" name="approve" defaultChecked className="accent-sage-600" />
        Approuver immédiatement (sinon le compte reste en attente)
      </label>
      <div className="mt-5">
        <Button type="submit" size="sm" disabled={pending}>
          {pending ? '…' : 'Créer le compte'}
        </Button>
      </div>
    </form>
  );
}
