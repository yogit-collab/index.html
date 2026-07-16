import { setRequestLocale } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { Section } from '@/components/site/content-blocks';
import { RequestForm } from './request-form';
import { isAccessRequestFormEnabled } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export default async function DemandePage({
  params: { locale },
}: {
  params: { locale: Locale };
}) {
  setRequestLocale(locale);
  const formEnabled = await isAccessRequestFormEnabled();

  return (
    <Section className="min-h-[70vh]">
      <RequestForm formEnabled={formEnabled} />
    </Section>
  );
}
