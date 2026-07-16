import { getTranslations, setRequestLocale } from 'next-intl/server';
import { getServerSession } from 'next-auth';
import { redirect } from '@/i18n/routing';
import { authOptions } from '@/lib/auth';
import type { Locale } from '@/i18n/routing';
import { Section } from '@/components/site/content-blocks';
import { LoginForm } from './login-form';

export default async function ConnexionPage({
  params: { locale },
}: {
  params: { locale: Locale };
}) {
  setRequestLocale(locale);
  const session = await getServerSession(authOptions);
  if (session?.user) {
    // Déjà connecté : l'admin va au dashboard, le parent à la galerie.
    redirect({ href: session.user.role === 'ADMIN' ? '/admin' : '/galerie', locale });
  }
  await getTranslations('galerie');

  return (
    <Section className="min-h-[70vh]">
      <LoginForm />
    </Section>
  );
}
