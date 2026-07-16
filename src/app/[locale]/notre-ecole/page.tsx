import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { PageHeader } from '@/components/site/page-header';
import { Section, FeatureRow, ValueGrid } from '@/components/site/content-blocks';
import { Heart, Sprout, Compass, HandHeart, BookOpen, Sparkles } from 'lucide-react';

export async function generateMetadata({ params }: { params: { locale: Locale } }) {
  const t = await getTranslations({ locale: params.locale, namespace: 'pages.school' });
  return { title: t('title'), description: t('lead') };
}

export default async function SchoolPage({
  params: { locale },
}: {
  params: { locale: Locale };
}) {
  setRequestLocale(locale);
  const t = await getTranslations('pages.school');

  const values = [
    { title: 'Bienveillance', text: 'Chaque enfant est accueilli avec attention et respect de son rythme.', icon: <Heart className="size-5" /> },
    { title: 'Exigence', text: 'Un cadre structurant et des attentes claires, adaptés à chaque âge.', icon: <BookOpen className="size-5" /> },
    { title: 'Ouverture', text: 'Trois langues, trois cultures, pour des enfants curieux du monde.', icon: <Compass className="size-5" /> },
    { title: 'Autonomie', text: 'Grandir en confiance, apprendre à faire seul et à coopérer.', icon: <Sprout className="size-5" /> },
    { title: 'Respect', text: 'Vivre ensemble, écouter, partager : des valeurs travaillées au quotidien.', icon: <HandHeart className="size-5" /> },
    { title: 'Créativité', text: 'Laisser place à l’imaginaire, à l’art et au jeu comme leviers d’apprentissage.', icon: <Sparkles className="size-5" /> },
  ];

  return (
    <>
      <PageHeader eyebrow={t('eyebrow')} title={t('title')} lead={t('lead')} />

      <Section>
        <FeatureRow eyebrow="Notre histoire" title="Une école née d’une conviction" imageLabel="Détails architecturaux" tone="cream">
          <p>
            <em>Texte à remplacer par l’école.</em> L’École les Rosiers est née de la
            volonté d’offrir aux familles de Témara une école exigeante et
            profondément humaine, où l’on apprend trois langues sans jamais perdre
            de vue le bien-être de l’enfant.
          </p>
          <p>
            Installée dans une résidence privée et sécurisée, l’école cultive un
            climat familial : on s’y connaît, on s’y respecte, et chaque enfant y
            trouve sa place.
          </p>
        </FeatureRow>
      </Section>

      <Section muted>
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <span className="eyebrow justify-center">Nos valeurs</span>
          <h2 className="mt-4 text-h2 text-balance">Ce qui nous guide chaque jour</h2>
        </div>
        <ValueGrid items={values} />
      </Section>

      <Section>
        <FeatureRow eyebrow="Notre approche" title="Une pédagogie active et rassurante" imageLabel="Salle de classe" tone="sage" reverse>
          <p>
            <em>Texte à remplacer par l’école.</em> Nous privilégions une pédagogie
            active : manipulation, projets, jeu et coopération. L’enfant est acteur
            de ses apprentissages, accompagné par des enseignants attentifs.
          </p>
          <p>
            Les petits effectifs permettent un suivi individualisé et une
            communication étroite avec les familles tout au long de l’année.
          </p>
        </FeatureRow>
      </Section>

      <Section muted>
        <FeatureRow eyebrow="L’équipe pédagogique" title="Des enseignants dédiés à chaque langue" imageLabel="Matériel pédagogique" tone="terracotta">
          <p>
            <em>Texte à remplacer par l’école.</em> Notre équipe réunit des
            enseignants qualifiés en français, en arabe et en anglais, ainsi qu’une
            direction disponible et à l’écoute des parents.
          </p>
          <p>
            Conformément à notre engagement de confidentialité, aucun visage de
            l’équipe n’est publié sur le site public.
          </p>
        </FeatureRow>
      </Section>
    </>
  );
}
