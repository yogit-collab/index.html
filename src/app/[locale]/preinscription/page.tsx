import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { PageHeader } from '@/components/site/page-header';
import { Section } from '@/components/site/content-blocks';
import { PreinscriptionForm } from './preinscription-form';

export async function generateMetadata({ params }: { params: { locale: Locale } }) {
  const t = await getTranslations({ locale: params.locale, namespace: 'preinscription' });
  return { title: t('title'), description: t('lead') };
}

export default async function PreinscriptionPage({
  params: { locale },
}: {
  params: { locale: Locale };
}) {
  setRequestLocale(locale);
  const t = await getTranslations('preinscription');

  return (
    <>
      <PageHeader eyebrow={t('eyebrow')} title={t('title')} lead={t('lead')} />
      <Section>
        <PreinscriptionForm />
      </Section>
    </>
  );
}
