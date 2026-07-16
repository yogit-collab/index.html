import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import type { Locale } from '@/i18n/routing';
import { Button } from '@/components/ui/button';
import { Reveal } from '@/components/ui/reveal';
import { ImageFrame } from '@/components/site/image-frame';
import { Languages, ShieldCheck, Users, ArrowRight, Quote } from 'lucide-react';

export default async function HomePage({
  params: { locale },
}: {
  params: { locale: Locale };
}) {
  setRequestLocale(locale);
  const t = await getTranslations('home');
  const nav = await getTranslations('nav');

  const pillars = [
    { icon: Languages, key: 'trilingue', tone: 'sage' as const },
    { icon: ShieldCheck, key: 'securite', tone: 'terracotta' as const },
    { icon: Users, key: 'effectifs', tone: 'gold' as const },
  ];

  const testimonials = [
    {
      quote:
        'Ma fille a fait une rentrée sereine. L’équipe connaît chaque enfant par son prénom, on sent un vrai suivi.',
      author: 'Une maman de Grande Section',
    },
    {
      quote:
        'Le trilinguisme est réel, pas un argument marketing. Mon fils passe du français à l’arabe avec aisance.',
      author: 'Un papa de CE1',
    },
    {
      quote:
        'Le cadre sécurisé de la résidence nous a rassurés dès la première visite. Petits effectifs, vraie attention.',
      author: 'Des parents de CP',
    },
  ];

  return (
    <>
      {/* ---------- HERO ---------- */}
      <section className="relative overflow-hidden bg-gradient-to-b from-accent/50 via-background to-background">
        <div className="container grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <span className="eyebrow">{t('hero.eyebrow')}</span>
            <h1 className="mt-6 text-display text-balance">{t('hero.title')}</h1>
            <p className="mt-6 max-w-xl text-lead text-ink-soft">{t('hero.subtitle')}</p>
            <div className="mt-9 flex flex-wrap gap-4">
              <Button asChild size="lg">
                <Link href="/preinscription">
                  {t('hero.ctaPrimary')}
                  <ArrowRight className="size-4 rtl:rotate-180" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/notre-ecole">{t('hero.ctaSecondary')}</Link>
              </Button>
            </div>
          </Reveal>

          <Reveal delay={120} className="relative">
            <ImageFrame
              alt="La cour et les locaux de l'École les Rosiers"
              aspect="aspect-[4/5]"
              tone="sage"
              label="Cour & locaux"
              priority
              className="mx-auto max-w-md"
            />
            {/* Carte flottante décorative */}
            <div className="absolute -bottom-6 -start-4 hidden rounded-xl border border-sage-100 bg-white p-5 shadow-lift sm:block">
              <p className="font-serif text-3xl text-sage-700">3</p>
              <p className="text-xs font-medium uppercase tracking-wider text-ink-muted">
                langues dès la maternelle
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------- PILIERS ---------- */}
      <section className="section">
        <div className="container">
          <Reveal className="mx-auto max-w-2xl text-center">
            <span className="eyebrow justify-center">{t('pillars.eyebrow')}</span>
            <h2 className="mt-4 text-h2 text-balance">{t('pillars.title')}</h2>
          </Reveal>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {pillars.map((p, i) => {
              const Icon = p.icon;
              return (
                <Reveal key={p.key} delay={i * 110}>
                  <article className="group h-full rounded-2xl border border-sage-100 bg-card p-8 shadow-soft transition-shadow hover:shadow-lift">
                    <span className="inline-flex size-12 items-center justify-center rounded-xl bg-sage-50 text-sage-700 ring-1 ring-sage-100">
                      <Icon className="size-6" />
                    </span>
                    <h3 className="mt-6 text-h3">{t(`pillars.${p.key}.title`)}</h3>
                    <p className="mt-3 text-ink-soft leading-relaxed">
                      {t(`pillars.${p.key}.text`)}
                    </p>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ---------- NIVEAUX ---------- */}
      <section className="section bg-gradient-to-b from-background to-accent/30">
        <div className="container">
          <Reveal className="max-w-2xl">
            <span className="eyebrow">{t('levels.eyebrow')}</span>
            <h2 className="mt-4 text-h2 text-balance">{t('levels.title')}</h2>
          </Reveal>

          <div className="mt-12 grid gap-8 lg:grid-cols-2">
            {(['maternelle', 'primaire'] as const).map((lvl, i) => (
              <Reveal key={lvl} delay={i * 120}>
                <Link
                  href={`/${lvl}`}
                  className="group grid overflow-hidden rounded-2xl border border-sage-100 bg-card shadow-soft transition-shadow hover:shadow-lift sm:grid-cols-2"
                >
                  <ImageFrame
                    alt={t(`levels.${lvl}.title`)}
                    aspect="aspect-[4/3] sm:aspect-auto sm:h-full"
                    tone={i === 0 ? 'terracotta' : 'sage'}
                    className="rounded-none border-0 shadow-none"
                    label={t(`levels.${lvl}.title`)}
                  />
                  <div className="flex flex-col justify-center p-8">
                    <h3 className="text-h3">{t(`levels.${lvl}.title`)}</h3>
                    <p className="mt-3 text-ink-soft leading-relaxed">
                      {t(`levels.${lvl}.text`)}
                    </p>
                    <span className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-sage-700 transition-colors group-hover:text-sage-900">
                      {nav(lvl)}
                      <ArrowRight className="size-4 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- TÉMOIGNAGES ---------- */}
      <section className="section">
        <div className="container">
          <Reveal className="mx-auto max-w-2xl text-center">
            <span className="eyebrow justify-center">{t('testimonials.eyebrow')}</span>
            <h2 className="mt-4 text-h2 text-balance">{t('testimonials.title')}</h2>
          </Reveal>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {testimonials.map((item, i) => (
              <Reveal key={i} delay={i * 100}>
                <figure className="flex h-full flex-col rounded-2xl border border-sage-100 bg-cream-50 p-8 shadow-soft">
                  <Quote className="size-8 text-gold-400" />
                  <blockquote className="mt-4 flex-1 font-serif text-xl leading-relaxed text-ink">
                    « {item.quote} »
                  </blockquote>
                  <figcaption className="mt-6 text-sm font-medium text-terracotta-600">
                    {item.author}
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- CTA ---------- */}
      <section className="section pt-0">
        <div className="container">
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl bg-sage-800 px-8 py-16 text-center sm:px-16">
              <div className="pointer-events-none absolute inset-0 opacity-20">
                <div className="absolute -right-16 -top-16 size-64 rounded-full bg-gold-300 blur-3xl" />
                <div className="absolute -bottom-16 -left-16 size-64 rounded-full bg-terracotta-400 blur-3xl" />
              </div>
              <div className="relative mx-auto max-w-2xl">
                <h2 className="text-h2 text-cream-50">{t('cta.title')}</h2>
                <p className="mt-4 text-lead text-cream-100/85">{t('cta.text')}</p>
                <div className="mt-8">
                  <Button asChild size="lg" variant="gold">
                    <Link href="/preinscription">{t('cta.button')}</Link>
                  </Button>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
