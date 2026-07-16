import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { PageHeader } from '@/components/site/page-header';
import { Section, FeatureRow, ValueGrid, Timeline } from '@/components/site/content-blocks';
import { Palette, Music, Hand, Puzzle, Baby, Sparkles } from 'lucide-react';

export async function generateMetadata({ params }: { params: { locale: Locale } }) {
  const t = await getTranslations({ locale: params.locale, namespace: 'pages.maternelle' });
  return { title: t('title'), description: t('lead') };
}

export default async function MaternellePage({
  params: { locale },
}: {
  params: { locale: Locale };
}) {
  setRequestLocale(locale);
  const t = await getTranslations('pages.maternelle');

  const domains = [
    { title: 'Langage', text: 'Vocabulaire, écoute, premières lettres et plaisir des histoires.', icon: <Baby className="size-5" /> },
    { title: 'Éveil sensoriel', text: 'Explorer les matières, les sons, les couleurs et les textures.', icon: <Hand className="size-5" /> },
    { title: 'Créativité', text: 'Arts plastiques, dessin, modelage : exprimer et imaginer.', icon: <Palette className="size-5" /> },
    { title: 'Musique & rythme', text: 'Chansons dans les trois langues, comptines et petits instruments.', icon: <Music className="size-5" /> },
    { title: 'Motricité', text: 'Jeux moteurs, motricité fine, coordination et équilibre.', icon: <Puzzle className="size-5" /> },
    { title: 'Vivre ensemble', text: 'Partager, attendre son tour, prendre soin des autres.', icon: <Sparkles className="size-5" /> },
  ];

  const journee = [
    { time: '8h30', title: 'Accueil échelonné', text: 'Un temps calme pour se séparer en douceur et retrouver ses repères.' },
    { time: '9h00', title: 'Rituels & langage', text: 'Date, météo, comptines. Éveil au français et à l’arabe.' },
    { time: '10h15', title: 'Ateliers', text: 'Manipulation, arts, jeux mathématiques en petits groupes.' },
    { time: '11h30', title: 'Récréation & motricité', text: 'Jeux extérieurs dans la cour close et sécurisée.' },
    { time: '12h00', title: 'Déjeuner & repos', text: 'Cantine puis sieste pour les plus petits.' },
    { time: '14h30', title: 'Éveil & anglais', text: 'Découverte de l’anglais par le jeu, éveil sensoriel.' },
    { time: '16h30', title: 'Sortie', text: 'Bilan de la journée et retrouvailles avec les familles.' },
  ];

  return (
    <>
      <PageHeader eyebrow={t('eyebrow')} title={t('title')} lead={t('lead')} />

      <Section>
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <span className="eyebrow justify-center">Le programme</span>
          <h2 className="mt-4 text-h2 text-balance">Six domaines pour bien grandir</h2>
        </div>
        <ValueGrid items={domains} />
      </Section>

      <Section muted>
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <span className="eyebrow">Une journée type</span>
            <h2 className="mt-4 text-h2 text-balance">Le rythme d’une journée en maternelle</h2>
            <p className="prose-rosiers mt-5">
              <em>Texte à remplacer par l’école.</em> Chaque journée alterne temps
              calmes et temps actifs, dans un cadre stable et rassurant qui aide
              l’enfant à prendre ses repères.
            </p>
          </div>
          <Timeline items={journee} />
        </div>
      </Section>

      <Section>
        <FeatureRow eyebrow="Éveil & créativité" title="Apprendre en jouant, s’émerveiller en explorant" imageLabel="Atelier créatif" tone="terracotta">
          <p>
            <em>Texte à remplacer par l’école.</em> En maternelle, le jeu est le
            premier des apprentissages. Les enfants explorent, manipulent et créent,
            développant curiosité, confiance et autonomie.
          </p>
        </FeatureRow>
      </Section>
    </>
  );
}
