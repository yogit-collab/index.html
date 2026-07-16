import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { PageHeader } from '@/components/site/page-header';
import { Section, ValueGrid } from '@/components/site/content-blocks';
import { Reveal } from '@/components/ui/reveal';
import { ImageFrame } from '@/components/site/image-frame';
import { Palette, TreePine, Trophy, BookMarked, PartyPopper, Utensils } from 'lucide-react';

export async function generateMetadata({ params }: { params: { locale: Locale } }) {
  const t = await getTranslations({ locale: params.locale, namespace: 'pages.vieScolaire' });
  return { title: t('title'), description: t('lead') };
}

export default async function VieScolairePage({
  params: { locale },
}: {
  params: { locale: Locale };
}) {
  setRequestLocale(locale);
  const t = await getTranslations('pages.vieScolaire');

  const activites = [
    { title: 'Ateliers artistiques', text: 'Arts plastiques, théâtre et musique pour cultiver la créativité.', icon: <Palette className="size-5" /> },
    { title: 'Sorties nature', text: 'Fermes pédagogiques, jardins et découvertes en plein air.', icon: <TreePine className="size-5" /> },
    { title: 'Sport & motricité', text: 'Activités physiques adaptées à chaque âge, esprit d’équipe.', icon: <Trophy className="size-5" /> },
    { title: 'Bibliothèque', text: 'Un espace de lecture dans les trois langues de l’école.', icon: <BookMarked className="size-5" /> },
    { title: 'Fêtes & événements', text: 'Kermesse, spectacles et célébrations tout au long de l’année.', icon: <PartyPopper className="size-5" /> },
    { title: 'Cantine', text: 'Des repas équilibrés dans un cadre convivial et surveillé.', icon: <Utensils className="size-5" /> },
  ];

  return (
    <>
      <PageHeader eyebrow={t('eyebrow')} title={t('title')} lead={t('lead')} />

      <Section>
        <ValueGrid items={activites} />
      </Section>

      <Section muted>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Reveal className="md:col-span-2">
            <ImageFrame alt="Sortie pédagogique — plan large" aspect="aspect-[16/10]" tone="sage" label="Sortie pédagogique" />
          </Reveal>
          <Reveal delay={100}>
            <ImageFrame alt="Atelier créatif — matériel" aspect="aspect-[16/10] md:aspect-auto md:h-full" tone="terracotta" label="Atelier" />
          </Reveal>
        </div>
        <Reveal className="mx-auto mt-10 max-w-prose text-center">
          <p className="prose-rosiers mx-auto">
            <em>Texte à remplacer par l’école.</em> Au-delà des apprentissages, la
            vie scolaire ouvre les enfants au monde, développe leur curiosité et
            tisse des liens durables entre les familles.
          </p>
        </Reveal>
      </Section>
    </>
  );
}
