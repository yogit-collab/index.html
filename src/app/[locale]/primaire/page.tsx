import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { PageHeader } from '@/components/site/page-header';
import { Section, FeatureRow, ValueGrid } from '@/components/site/content-blocks';
import { Reveal } from '@/components/ui/reveal';
import { Languages, Calculator, Globe2, FlaskConical, PenTool, GraduationCap } from 'lucide-react';

export async function generateMetadata({ params }: { params: { locale: Locale } }) {
  const t = await getTranslations({ locale: params.locale, namespace: 'pages.primaire' });
  return { title: t('title'), description: t('lead') };
}

export default async function PrimairePage({
  params: { locale },
}: {
  params: { locale: Locale };
}) {
  setRequestLocale(locale);
  const t = await getTranslations('pages.primaire');

  const matieres = [
    { title: 'Français', text: 'Lecture, expression écrite et orale, littérature adaptée.', icon: <PenTool className="size-5" /> },
    { title: 'Arabe', text: 'Langue et culture, lecture et écriture, progression structurée.', icon: <Languages className="size-5" /> },
    { title: 'Anglais', text: 'Compréhension et expression, approche vivante et régulière.', icon: <Globe2 className="size-5" /> },
    { title: 'Mathématiques', text: 'Raisonnement, calcul, résolution de problèmes concrets.', icon: <Calculator className="size-5" /> },
    { title: 'Découverte du monde', text: 'Sciences, histoire, géographie et éducation civique.', icon: <FlaskConical className="size-5" /> },
    { title: 'Préparation au collège', text: 'Méthodes de travail et autonomie pour aborder la suite.', icon: <GraduationCap className="size-5" /> },
  ];

  const levels = ['CP', 'CE1', 'CE2', 'CM1', 'CM2'];

  return (
    <>
      <PageHeader eyebrow={t('eyebrow')} title={t('title')} lead={t('lead')} />

      <Section>
        <FeatureRow eyebrow="Le programme trilingue" title="Trois langues, un socle solide" imageLabel="Livres & cahiers" tone="sage">
          <p>
            <em>Texte à remplacer par l’école.</em> Du CP au CM2, les élèves suivent
            un programme trilingue cohérent : le français et l’arabe comme langues
            d’enseignement, l’anglais renforcé tout au long du cursus.
          </p>
          <p>
            L’objectif : des enfants à l’aise dans les trois langues, capables de
            passer de l’une à l’autre avec naturel.
          </p>
        </FeatureRow>
      </Section>

      <Section muted>
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <span className="eyebrow justify-center">Les matières</span>
          <h2 className="mt-4 text-h2 text-balance">Un enseignement complet et exigeant</h2>
        </div>
        <ValueGrid items={matieres} />
      </Section>

      <Section>
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="eyebrow justify-center">Les niveaux</span>
          <h2 className="mt-4 text-h2 text-balance">Du CP au CM2</h2>
        </Reveal>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          {levels.map((lvl, i) => (
            <Reveal key={lvl} delay={i * 60}>
              <div className="flex size-24 flex-col items-center justify-center rounded-2xl border border-sage-100 bg-card shadow-soft sm:size-28">
                <span className="font-serif text-3xl text-sage-700">{lvl}</span>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section muted>
        <FeatureRow eyebrow="Passage au collège" title="Préparer sereinement la suite" imageLabel="Espace de travail" tone="gold" reverse>
          <p>
            <em>Texte à remplacer par l’école.</em> En fin de primaire, nous
            accompagnons chaque élève et sa famille dans la transition vers le
            collège : méthodes de travail, autonomie et confiance en soi.
          </p>
        </FeatureRow>
      </Section>
    </>
  );
}
