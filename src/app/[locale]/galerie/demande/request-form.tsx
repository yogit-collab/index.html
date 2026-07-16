'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { useTranslations } from 'next-intl';
import { requestAccess, type RequestState } from '../actions';
import { Link } from '@/i18n/routing';
import { Input, Select } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { LEVELS } from '@/lib/constants';
import { CheckCircle2, ShieldCheck } from 'lucide-react';

const initial: RequestState = { ok: false };

function Submit() {
  const { pending } = useFormStatus();
  const t = useTranslations('galerie.request');
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? '…' : t('submit')}
    </Button>
  );
}

export function RequestForm({ formEnabled }: { formEnabled: boolean }) {
  const t = useTranslations('galerie.request');
  const tLogin = useTranslations('galerie.login');
  const [state, action] = useFormState(requestAccess, initial);

  if (!formEnabled) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-sage-100 bg-cream-50 p-8 text-center shadow-soft">
        <p className="text-ink-soft">{t('disabled')}</p>
        <Button asChild variant="secondary" className="mt-5">
          <a href="https://wa.me/212537629060" target="_blank" rel="noopener noreferrer">
            WhatsApp
          </a>
        </Button>
      </div>
    );
  }

  if (state.ok) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-sage-100 bg-sage-50 p-8 text-center shadow-soft">
        <CheckCircle2 className="mx-auto size-12 text-sage-600" />
        <p className="mt-4 text-ink-soft">{t('success')}</p>
        <Button asChild variant="outline" className="mt-6">
          <Link href="/galerie/connexion">{tLogin('submit')}</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md">
      <div className="rounded-2xl border border-sage-100 bg-card p-8 shadow-soft">
        <h1 className="font-serif text-2xl text-ink">{t('title')}</h1>
        <p className="mt-2 text-sm text-ink-soft">{t('lead')}</p>

        <form action={action} className="mt-6 space-y-5">
          {state.error && state.error !== 'form-disabled' && (
            <p className="rounded-md border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
              {state.error}
            </p>
          )}
          <div className="space-y-2">
            <Label htmlFor="name">{t('parentName')}</Label>
            <Input id="name" name="name" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">{t('email')}</Label>
            <Input id="email" name="email" type="email" required autoComplete="email" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="childName">{t('childName')}</Label>
              <Input id="childName" name="childName" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="childClass">{t('childClass')}</Label>
              <Select id="childClass" name="childClass" required defaultValue="">
                <option value="" disabled>
                  —
                </option>
                {LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Mot de passe (8 caractères min.)</Label>
            <Input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" />
          </div>
          <div className="flex items-start gap-2 rounded-lg bg-sage-50 p-3 text-xs text-ink-soft">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-sage-600" />
            <span>{t('status.pending')}</span>
          </div>
          <Submit />
        </form>
      </div>
    </div>
  );
}
