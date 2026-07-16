import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Link } from '@/i18n/routing';
import type { Locale } from '@/i18n/routing';
import { ImageFrame } from '@/components/site/image-frame';
import { Reveal } from '@/components/ui/reveal';
import { prisma } from '@/lib/prisma';
import { ArrowLeft } from 'lucide-react';

export const dynamic = 'force-dynamic';

const localeMap: Record<Locale, string> = { fr: 'fr-FR', ar: 'ar-MA', en: 'en-GB' };

export async function generateMetadata({
  params,
}: {
  params: { locale: Locale; slug: string };
}) {
  const article = await prisma.article.findUnique({ where: { slug: params.slug } });
  if (!article) return {};
  return { title: article.title, description: article.excerpt };
}

export default async function ArticlePage({
  params: { locale, slug },
}: {
  params: { locale: Locale; slug: string };
}) {
  setRequestLocale(locale);
  const t = await getTranslations('pages.actualites');
  const article = await prisma.article.findUnique({ where: { slug } });
  if (!article || !article.published) notFound();

  const fmt = (d: Date | null) =>
    d ? new Intl.DateTimeFormat(localeMap[locale], { dateStyle: 'long' }).format(d) : '';

  return (
    <article className="pb-20">
      <div className="border-b border-sage-100 bg-gradient-to-b from-accent/40 to-background">
        <div className="container max-w-3xl py-14">
          <Link
            href="/actualites"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-sage-700 hover:text-sage-900"
          >
            <ArrowLeft className="size-4 rtl:rotate-180" />
            {t('title')}
          </Link>
          <p className="mt-6 text-xs font-medium uppercase tracking-wider text-terracotta-600">
            {t('publishedOn')} {fmt(article.publishedAt)}
          </p>
          <h1 className="mt-3 text-h1 text-balance">{article.title}</h1>
          <p className="mt-4 text-lead text-ink-soft">{article.excerpt}</p>
        </div>
      </div>

      <div className="container max-w-3xl">
        <Reveal className="-mt-2 pt-10">
          <ImageFrame src={article.coverImage ?? undefined} alt={article.title} aspect="aspect-[16/9]" tone="sage" />
        </Reveal>
        <Reveal className="prose-rosiers mx-auto mt-10">
          {article.body.split('\n').filter(Boolean).map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </Reveal>
      </div>
    </article>
  );
}
