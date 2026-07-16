import { getTranslations, setRequestLocale } from 'next-intl/server';
import { getServerSession } from 'next-auth';
import { Link, redirect } from '@/i18n/routing';
import { authOptions } from '@/lib/auth';
import type { Locale } from '@/i18n/routing';
import { Section } from '@/components/site/content-blocks';
import { PageHeader } from '@/components/site/page-header';
import { Button } from '@/components/ui/button';
import { LoginForm } from './connexion/login-form';
import { PrivatePhoto } from '@/components/gallery/private-photo';
import { LogoutButton } from '@/components/gallery/logout-button';
import { listAlbumsForUser } from '@/lib/gallery-access';
import { AccountStatus } from '@/lib/constants';
import { Clock, ShieldAlert, Lock, Images } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function GaleriePage({
  params: { locale },
}: {
  params: { locale: Locale };
}) {
  setRequestLocale(locale);
  const t = await getTranslations('galerie');
  const session = await getServerSession(authOptions);

  // --- Non connecté : formulaire de connexion + rappel de protection ---
  if (!session?.user) {
    return (
      <>
        <PageHeader eyebrow={t('eyebrow')} title={t('title')} lead={t('lead')} />
        <Section>
          <div className="mx-auto mb-10 flex max-w-md items-start gap-3 rounded-xl border border-gold-200 bg-gold-200/10 p-4 text-sm text-ink-soft">
            <Lock className="mt-0.5 size-5 shrink-0 text-sage-600" />
            <span>{t('protectedNotice')}</span>
          </div>
          <LoginForm />
        </Section>
      </>
    );
  }

  // L'admin est redirigé vers son dashboard.
  if (session.user.role === 'ADMIN') {
    redirect({ href: '/admin', locale });
  }

  // --- Connecté mais VERROU 1 fermé (en attente / suspendu) ---
  if (session.user.status !== AccountStatus.APPROVED) {
    const pending = session.user.status === AccountStatus.PENDING;
    return (
      <>
        <PageHeader eyebrow={t('eyebrow')} title={t('title')} />
        <Section className="min-h-[40vh]">
          <div className="mx-auto max-w-md rounded-2xl border border-sage-100 bg-card p-8 text-center shadow-soft">
            <span className="inline-flex size-12 items-center justify-center rounded-xl bg-accent text-sage-700">
              {pending ? <Clock className="size-6" /> : <ShieldAlert className="size-6" />}
            </span>
            <p className="mt-5 text-ink-soft">
              {pending ? t('request.status.pending') : t('request.status.suspended')}
            </p>
            <div className="mt-6">
              <LogoutButton />
            </div>
          </div>
        </Section>
      </>
    );
  }

  // --- Approuvé : on liste les albums autorisés (verrous 1 & 2 appliqués) ---
  const albums = await listAlbumsForUser(session.user.id);

  return (
    <>
      <div className="border-b border-sage-100 bg-gradient-to-b from-accent/40 to-background">
        <div className="container flex flex-col gap-4 py-10 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="eyebrow">{t('eyebrow')}</span>
            <h1 className="mt-3 text-h2">{t('title')}</h1>
            <p className="mt-2 text-sm text-ink-soft">
              {t('albums.protected')} · {session.user.name}
            </p>
          </div>
          <LogoutButton />
        </div>
      </div>

      <Section>
        {albums.length === 0 ? (
          <div className="mx-auto max-w-md rounded-2xl border border-sage-100 bg-cream-50 p-10 text-center text-ink-soft shadow-soft">
            <Images className="mx-auto size-10 text-sage-400" />
            <p className="mt-4">{t('albums.empty')}</p>
          </div>
        ) : (
          <div className="space-y-16">
            {albums.map((album) => (
              <section key={album.id}>
                <div className="flex items-baseline justify-between gap-4 border-b border-sage-100 pb-4">
                  <div>
                    <h2 className="font-serif text-2xl text-ink">{album.title}</h2>
                    {album.description && (
                      <p className="mt-1 text-sm text-ink-soft">{album.description}</p>
                    )}
                  </div>
                  <span className="shrink-0 text-sm text-ink-muted">
                    {album.photos.length} {t('albums.photos')}
                  </span>
                </div>
                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                  {album.photos.map((photo) => (
                    <PrivatePhoto
                      key={photo.id}
                      id={photo.id}
                      caption={photo.caption}
                      watermark="École les Rosiers"
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </Section>
    </>
  );
}
