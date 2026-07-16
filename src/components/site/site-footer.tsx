import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import type { Locale } from '@/i18n/routing';
import { footerExplore, footerPractical } from '@/lib/nav';
import { Logo } from './logo';
import { MapPin, Phone, Clock } from 'lucide-react';

export function SiteFooter({ locale }: { locale: Locale }) {
  const t = useTranslations('footer');
  const nav = useTranslations('nav');
  const contact = useTranslations('pages.contact');
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-sage-100 bg-sage-900 text-cream-100">
      <div className="container grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-1">
          <Logo className="[&_span]:text-cream-50 [&_.text-ink]:text-cream-50" />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-cream-100/70">
            {t('about')}
          </p>
        </div>

        <div>
          <h3 className="font-serif text-lg text-gold-200">{t('explore')}</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {footerExplore.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-cream-100/75 transition-colors hover:text-gold-200"
                >
                  {nav(item.key)}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-serif text-lg text-gold-200">{t('practical')}</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {footerPractical.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-cream-100/75 transition-colors hover:text-gold-200"
                >
                  {nav(item.key)}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-serif text-lg text-gold-200">{nav('contact')}</h3>
          <ul className="mt-4 space-y-3.5 text-sm text-cream-100/80">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-gold-300" />
              <span>
                Villa 3, Résidence Al Houda, Bd Sahl Rhone, Massira 1, Témara
              </span>
            </li>
            <li className="flex gap-3">
              <Phone className="mt-0.5 size-4 shrink-0 text-gold-300" />
              <a href="tel:+212537629060" className="hover:text-gold-200" dir="ltr">
                +212 5 37 62 90 60
              </a>
            </li>
            <li className="flex gap-3">
              <Clock className="mt-0.5 size-4 shrink-0 text-gold-300" />
              <span>{contact('hoursValue')}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container flex flex-col items-center justify-between gap-3 py-6 text-xs text-cream-100/60 sm:flex-row">
          <p>
            © {year} École les Rosiers. {t('rights')}
          </p>
          <div className="flex items-center gap-4">
            <Link href="/confidentialite" className="hover:text-gold-200">
              {t('privacy')}
            </Link>
            <Link href="/galerie" className="hover:text-gold-200">
              {nav('galerie')}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
