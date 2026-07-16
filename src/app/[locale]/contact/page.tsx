import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { PageHeader } from '@/components/site/page-header';
import { Section } from '@/components/site/content-blocks';
import { Reveal } from '@/components/ui/reveal';
import { Button } from '@/components/ui/button';
import { MapPin, Phone, Clock, Navigation, MessageCircle } from 'lucide-react';

export async function generateMetadata({ params }: { params: { locale: Locale } }) {
  const t = await getTranslations({ locale: params.locale, namespace: 'pages.contact' });
  return { title: t('title'), description: t('lead') };
}

const ADDRESS = 'Villa 3, Résidence Al Houda, Bd Sahl Rhone, Massira 1, Témara';
const MAPS_QUERY = encodeURIComponent(ADDRESS);

export default async function ContactPage({
  params: { locale },
}: {
  params: { locale: Locale };
}) {
  setRequestLocale(locale);
  const t = await getTranslations('pages.contact');

  return (
    <>
      <PageHeader eyebrow={t('eyebrow')} title={t('title')} lead={t('lead')} />
      <Section>
        <div className="grid gap-10 lg:grid-cols-5 lg:gap-14">
          {/* Coordonnées */}
          <Reveal className="lg:col-span-2">
            <ul className="space-y-7">
              <li className="flex gap-4">
                <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-sage-50 text-sage-700 ring-1 ring-sage-100">
                  <MapPin className="size-5" />
                </span>
                <div>
                  <h3 className="font-medium text-ink">{t('address')}</h3>
                  <p className="mt-1 text-sm text-ink-soft">{ADDRESS}</p>
                </div>
              </li>
              <li className="flex gap-4">
                <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-sage-50 text-sage-700 ring-1 ring-sage-100">
                  <Phone className="size-5" />
                </span>
                <div>
                  <h3 className="font-medium text-ink">{t('phone')}</h3>
                  <a href="tel:+212537629060" dir="ltr" className="mt-1 block text-sm text-sage-700 hover:text-sage-900">
                    +212 5 37 62 90 60
                  </a>
                </div>
              </li>
              <li className="flex gap-4">
                <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-sage-50 text-sage-700 ring-1 ring-sage-100">
                  <Clock className="size-5" />
                </span>
                <div>
                  <h3 className="font-medium text-ink">{t('hours')}</h3>
                  <p className="mt-1 text-sm text-ink-soft">{t('hoursValue')}</p>
                </div>
              </li>
            </ul>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild variant="outline">
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${MAPS_QUERY}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Navigation className="size-4" />
                  {t('directions')}
                </a>
              </Button>
              <Button asChild variant="secondary">
                <a
                  href="https://wa.me/212537629060"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle className="size-4" />
                  WhatsApp
                </a>
              </Button>
            </div>
          </Reveal>

          {/* Carte Google Maps intégrée */}
          <Reveal delay={120} className="lg:col-span-3">
            <div className="overflow-hidden rounded-2xl border border-sage-100 shadow-soft">
              <iframe
                title={t('mapTitle')}
                src={`https://www.google.com/maps?q=${MAPS_QUERY}&output=embed`}
                width="100%"
                height="440"
                style={{ border: 0 }}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </Reveal>
        </div>
      </Section>
    </>
  );
}
