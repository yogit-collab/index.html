import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { PageHeader } from '@/components/site/page-header';
import { Section } from '@/components/site/content-blocks';
import { Reveal } from '@/components/ui/reveal';
import { prisma } from '@/lib/prisma';
import { CalendarType } from '@/lib/constants';
import { cn } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: { locale: Locale } }) {
  const t = await getTranslations({ locale: params.locale, namespace: 'pages.calendrier' });
  return { title: t('title'), description: t('lead') };
}

const localeMap: Record<Locale, string> = { fr: 'fr-FR', ar: 'ar-MA', en: 'en-GB' };

export default async function CalendrierPage({
  params: { locale },
}: {
  params: { locale: Locale };
}) {
  setRequestLocale(locale);
  const t = await getTranslations('pages.calendrier');
  const events = await prisma.calendarEvent.findMany({ orderBy: { startDate: 'asc' } });

  const typeLabel: Record<string, string> = {
    [CalendarType.VACANCES]: t('vacances'),
    [CalendarType.REUNION]: t('reunion'),
    [CalendarType.EVENEMENT]: t('evenement'),
  };
  const typeStyle: Record<string, string> = {
    [CalendarType.VACANCES]: 'bg-terracotta-50 text-terracotta-700 ring-terracotta-100',
    [CalendarType.REUNION]: 'bg-sage-50 text-sage-700 ring-sage-100',
    [CalendarType.EVENEMENT]: 'bg-gold-200/40 text-gold-500 ring-gold-200',
  };

  const fmt = (d: Date) =>
    new Intl.DateTimeFormat(localeMap[locale], { day: 'numeric', month: 'long', year: 'numeric' }).format(d);

  return (
    <>
      <PageHeader eyebrow={t('eyebrow')} title={t('title')} lead={t('lead')} />
      <Section>
        {events.length === 0 ? (
          <p className="text-center text-ink-muted">{t('empty')}</p>
        ) : (
          <ol className="mx-auto max-w-3xl divide-y divide-sage-100 overflow-hidden rounded-2xl border border-sage-100 bg-card shadow-soft">
            {events.map((e, i) => (
              <Reveal as="li" key={e.id} delay={Math.min(i * 40, 300)}>
                <div className="flex flex-col gap-2 p-6 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <span
                      className={cn(
                        'inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ring-1',
                        typeStyle[e.type],
                      )}
                    >
                      {typeLabel[e.type]}
                    </span>
                    <h3 className="mt-2 font-serif text-xl text-ink">{e.title}</h3>
                    {e.note && <p className="mt-1 text-sm text-ink-soft">{e.note}</p>}
                  </div>
                  <div className="shrink-0 text-sm text-ink-soft sm:text-end">
                    <p>{fmt(e.startDate)}</p>
                    {e.endDate && (
                      <p className="text-ink-muted">→ {fmt(e.endDate)}</p>
                    )}
                  </div>
                </div>
              </Reveal>
            ))}
          </ol>
        )}
      </Section>
    </>
  );
}
