import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import type { Locale } from '@/i18n/routing';
import { PageHeader } from '@/components/site/page-header';
import { Section } from '@/components/site/content-blocks';
import { Reveal } from '@/components/ui/reveal';
import { ShieldCheck, EyeOff, Lock, UserCheck, FileText } from 'lucide-react';

export async function generateMetadata({ params }: { params: { locale: Locale } }) {
  const t = await getTranslations({ locale: params.locale, namespace: 'pages.confidentialite' });
  return { title: t('title'), description: t('lead') };
}

export default async function ConfidentialitePage({
  params: { locale },
}: {
  params: { locale: Locale };
}) {
  setRequestLocale(locale);
  const t = await getTranslations('pages.confidentialite');

  const principles = [
    {
      icon: <EyeOff className="size-5" />,
      title: 'Aucun visage d’enfant sur le site public',
      text: 'Les pages publiques ne montrent jamais le visage d’un enfant ou d’un membre de l’équipe. Cette règle est absolue et prime sur toute considération esthétique.',
    },
    {
      icon: <Lock className="size-5" />,
      title: 'Un espace photos strictement privé',
      text: 'Les photos où figurent des enfants sont conservées dans un espace séparé, hors d’atteinte du public, et servies uniquement après vérification de vos droits d’accès.',
    },
    {
      icon: <UserCheck className="size-5" />,
      title: 'Votre accord, toujours',
      text: 'Aucune photo n’est rendue visible sans autorisation explicite de la direction. Vous pouvez à tout moment demander le retrait d’une photo de votre enfant : elle disparaît immédiatement.',
    },
    {
      icon: <ShieldCheck className="size-5" />,
      title: 'Données minimales et protégées',
      text: 'Nous ne collectons que les informations nécessaires (inscription, contact) et les métadonnées de localisation des photos (EXIF) sont supprimées avant tout stockage.',
    },
  ];

  return (
    <>
      <PageHeader eyebrow={t('eyebrow')} title={t('title')} lead={t('lead')} />

      <Section>
        <div className="grid gap-6 sm:grid-cols-2">
          {principles.map((p, i) => (
            <Reveal key={i} delay={i * 90}>
              <div className="flex h-full gap-4 rounded-2xl border border-sage-100 bg-card p-7 shadow-soft">
                <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-sage-50 text-sage-700 ring-1 ring-sage-100">
                  {p.icon}
                </span>
                <div>
                  <h3 className="font-serif text-xl text-ink">{p.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-soft">{p.text}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section muted>
        <Reveal className="mx-auto max-w-prose">
          <div className="flex items-center gap-3">
            <FileText className="size-5 text-sage-600" />
            <h2 className="font-serif text-2xl text-ink">Conformité à la loi 09-08</h2>
          </div>
          <div className="prose-rosiers mt-5 space-y-4">
            <p>
              <em>Texte à remplacer par l’école.</em> L’École les Rosiers traite les
              données personnelles conformément à la loi 09-08 relative à la
              protection des personnes physiques à l’égard du traitement des données
              à caractère personnel.
            </p>
            <p>
              <strong>Finalités :</strong> gestion des inscriptions, communication
              avec les familles, et partage de photos dans un cadre privé et
              contrôlé.
            </p>
            <p>
              <strong>Vos droits :</strong> vous disposez d’un droit d’accès, de
              rectification et d’opposition. Pour l’exercer, ou pour demander le
              retrait d’une photo, contactez la direction.
            </p>
            <p>
              <strong>Consentement à l’image :</strong> il est recueilli
              explicitement et peut être retiré à tout moment, sans aucune
              conséquence pour votre enfant.
            </p>
          </div>
          <p className="mt-8 text-sm text-ink-soft">
            Une question sur vos données ?{' '}
            <Link href="/contact" className="link-underline">
              Contactez-nous
            </Link>
            .
          </p>
        </Reveal>
      </Section>
    </>
  );
}
