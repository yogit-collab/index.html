'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import { useRouter, Link } from '@/i18n/routing';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Lock } from 'lucide-react';

export function LoginForm() {
  const t = useTranslations('galerie.login');
  const router = useRouter();
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(false);
    const form = new FormData(e.currentTarget);
    const res = await signIn('credentials', {
      email: String(form.get('email')),
      password: String(form.get('password')),
      redirect: false,
    });
    setLoading(false);
    if (res?.ok) {
      router.push('/galerie');
      router.refresh();
    } else {
      setError(true);
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <div className="rounded-2xl border border-sage-100 bg-card p-8 shadow-soft">
        <span className="inline-flex size-12 items-center justify-center rounded-xl bg-sage-50 text-sage-700 ring-1 ring-sage-100">
          <Lock className="size-6" />
        </span>
        <h1 className="mt-5 font-serif text-2xl text-ink">{t('title')}</h1>

        <form onSubmit={onSubmit} className="mt-6 space-y-5">
          {error && (
            <p className="rounded-md border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
              {t('error')}
            </p>
          )}
          <div className="space-y-2">
            <Label htmlFor="email">{t('email')}</Label>
            <Input id="email" name="email" type="email" required autoComplete="email" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">{t('password')}</Label>
            <Input id="password" name="password" type="password" required autoComplete="current-password" />
          </div>
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? '…' : t('submit')}
          </Button>
        </form>
      </div>

      <p className="mt-5 text-center text-sm text-ink-soft">
        {t('noAccount')}{' '}
        <Link href="/galerie/demande" className="link-underline">
          {t('requestAccess')}
        </Link>
      </p>
    </div>
  );
}
