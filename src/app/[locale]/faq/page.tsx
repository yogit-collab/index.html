import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { PageHeader } from '@/components/site/page-header';
import { Section } from '@/components/site/content-blocks';
import { Reveal } from '@/components/ui/reveal';
import { Plus } from 'lucide-react';

export async function generateMetadata({ params }: { params: { locale: Locale } }) {
  const t = await getTranslations({ locale: params.locale, namespace: 'pages.faq' });
  return { title: t('title'), description: t('lead') };
}

// Contenu placeholder crédible — à remplacer par l'école.
const faqGroups = [
  {
    group: 'Tarifs & inscription',
    items: [
      { q: 'Quels sont les frais de scolarité ?', a: 'Les tarifs sont communiqués sur demande et lors de la visite. Ils comprennent la scolarité trilingue et l’accès aux activités. Contactez la direction pour la grille détaillée.' },
      { q: 'Comment se déroule l’inscription ?', a: 'Elle commence par une pré-inscription en ligne, suivie d’un entretien et de la remise des documents. La pré-inscription ne vaut pas inscription définitive.' },
      { q: 'Y a-t-il des frais de dossier ?', a: 'Des frais d’inscription annuels peuvent s’appliquer. Le détail vous sera précisé lors de l’entretien.' },
    ],
  },
  {
    group: 'Horaires & organisation',
    items: [
      { q: 'Quels sont les horaires de l’école ?', a: 'L’accueil se fait du lundi au vendredi, de 8h30 à 17h00. Un accueil échelonné est prévu pour la maternelle.' },
      { q: 'Proposez-vous une garderie ?', a: 'Un accueil du matin et du soir peut être organisé selon les besoins des familles. Renseignez-vous auprès de la direction.' },
    ],
  },
  {
    group: 'Cantine & transport',
    items: [
      { q: 'Comment fonctionne la cantine ?', a: 'Des repas équilibrés sont proposés sur place dans un cadre convivial et surveillé. Les menus tiennent compte des besoins des enfants.' },
      { q: 'Un transport scolaire est-il assuré ?', a: 'Selon les zones, un service de transport peut être proposé. Contactez-nous pour connaître les circuits desservis.' },
    ],
  },
  {
    group: 'Vie quotidienne',
    items: [
      { q: 'Y a-t-il un uniforme ?', a: 'Une tenue d’école est demandée afin de favoriser l’égalité et le sentiment d’appartenance. Les détails sont remis à l’inscription.' },
      { q: 'Comment sont protégées les photos de mon enfant ?', a: 'Aucune photo d’enfant n’apparaît sur le site public. Les photos où figurent des enfants ne sont accessibles que dans un espace privé, sur autorisation explicite de la direction. Voir notre page Confidentialité.' },
    ],
  },
];

export default async function FaqPage({
  params: { locale },
}: {
  params: { locale: Locale };
}) {
  setRequestLocale(locale);
  const t = await getTranslations('pages.faq');

  return (
    <>
      <PageHeader eyebrow={t('eyebrow')} title={t('title')} lead={t('lead')} />
      <Section>
        <div className="mx-auto max-w-3xl space-y-12">
          {faqGroups.map((group, gi) => (
            <Reveal key={gi} delay={gi * 60}>
              <h2 className="font-serif text-2xl text-ink">{group.group}</h2>
              <div className="mt-5 space-y-3">
                {group.items.map((item, ii) => (
                  <details
                    key={ii}
                    className="group rounded-xl border border-sage-100 bg-card px-5 shadow-soft [&_summary::-webkit-details-marker]:hidden"
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-medium text-ink">
                      {item.q}
                      <Plus className="size-5 shrink-0 text-sage-500 transition-transform group-open:rotate-45" />
                    </summary>
                    <p className="pb-5 text-sm leading-relaxed text-ink-soft">{item.a}</p>
                  </details>
                ))}
              </div>
            </Reveal>
          ))}
        </div>
      </Section>
    </>
  );
}
