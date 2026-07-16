import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import type { Locale } from '@/i18n/routing';
import { PageHeader } from '@/components/site/page-header';
import { Section } from '@/components/site/content-blocks';
import { Reveal } from '@/components/ui/reveal';
import { ImageFrame } from '@/components/site/image-frame';
import { prisma } from '@/lib/prisma';
import { ArrowRight } from 'lucide-react';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: { locale: Locale } }) {
  const t = await getTranslations({ locale: params.locale, namespace: 'pages.actualites' });
  return { title: t('title'), description: t('lead') };
}

const localeMap: Record<Locale, string> = { fr: 'fr-FR', ar: 'ar-MA', en: 'en-GB' };

export default async function ActualitesPage({
  params: { locale },
}: {
  params: { locale: Locale };
}) {
  setRequestLocale(locale);
  const t = await getTranslations('pages.actualites');
  const articles = await prisma.article.findMany({
    where: { published: true },
    orderBy: { publishedAt: 'desc' },
  });

  const fmt = (d: Date | null) =>
    d ? new Intl.DateTimeFormat(localeMap[locale], { dateStyle: 'long' }).format(d) : '';

  return (
    <>
      <PageHeader eyebrow={t('eyebrow')} title={t('title')} lead={t('lead')} />
      <Section>
        {articles.length === 0 ? (
          <p className="text-center text-ink-muted">{t('empty')}</p>
        ) : (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {articles.map((a, i) => (
              <Reveal key={a.id} delay={i * 90}>
                <Link
                  href={`/actualites/${a.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-sage-100 bg-card shadow-soft transition-shadow hover:shadow-lift"
                >
                  <ImageFrame
                    src={a.coverImage ?? undefined}
                    alt={a.title}
                    aspect="aspect-[16/10]"
                    tone={i % 3 === 0 ? 'sage' : i % 3 === 1 ? 'terracotta' : 'gold'}
                    className="rounded-none border-0 shadow-none"
                  />
                  <div className="flex flex-1 flex-col p-6">
                    <p className="text-xs font-medium uppercase tracking-wider text-terracotta-600">
                      {t('publishedOn')} {fmt(a.publishedAt)}
                    </p>
                    <h3 className="mt-2 font-serif text-xl text-ink">{a.title}</h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-soft">
                      {a.excerpt}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-sage-700 group-hover:text-sage-900">
                      {t('readArticle')}
                      <ArrowRight className="size-4 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        )}
      </Section>
    </>
  );
}
