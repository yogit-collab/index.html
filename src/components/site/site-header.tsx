'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/routing';
import type { Locale } from '@/i18n/routing';
import { primaryNav } from '@/lib/nav';
import { Logo } from './logo';
import { LanguageSwitcher } from './language-switcher';
import { Button } from '@/components/ui/button';
import { Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export function SiteHeader({ locale }: { locale: Locale }) {
  const t = useTranslations('nav');
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Ferme le menu à chaque changement de page.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <header
      className={cn(
        'sticky top-0 z-40 border-b transition-colors duration-300',
        scrolled
          ? 'border-sage-100 bg-cream-50/90 backdrop-blur-md supports-[backdrop-filter]:bg-cream-50/75'
          : 'border-transparent bg-cream-50',
      )}
    >
      <div className="container flex h-20 items-center justify-between gap-4">
        <Link href="/" aria-label="Accueil" className="shrink-0">
          <Logo />
        </Link>

        {/* Navigation bureau */}
        <nav className="hidden items-center gap-1 xl:flex" aria-label="Navigation principale">
          {primaryNav.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'rounded-md px-3 py-2 text-sm font-medium transition-colors',
                  active
                    ? 'text-sage-900'
                    : 'text-ink-soft hover:text-sage-800 hover:bg-sage-50',
                )}
              >
                {t(item.key)}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden sm:block">
            <LanguageSwitcher compact />
          </div>
          <Button asChild size="sm" className="hidden md:inline-flex">
            <Link href="/preinscription">{t('preinscription')}</Link>
          </Button>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? t('close') : t('menuLabel')}
            aria-expanded={open}
            className="inline-flex size-11 items-center justify-center rounded-md text-sage-800 hover:bg-sage-50 xl:hidden"
          >
            {open ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>
      </div>

      {/* Menu mobile / tablette */}
      {open && (
        <div className="border-t border-sage-100 bg-cream-50 xl:hidden">
          <nav
            className="container flex flex-col gap-1 py-4"
            aria-label="Navigation mobile"
          >
            {primaryNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-md px-3 py-3 text-base font-medium text-ink-soft transition-colors hover:bg-sage-50 hover:text-sage-800"
              >
                {t(item.key)}
              </Link>
            ))}
            <div className="mt-3 flex items-center justify-between gap-3 border-t border-sage-100 pt-4">
              <LanguageSwitcher />
              <Button asChild className="flex-1">
                <Link href="/preinscription">{t('preinscription')}</Link>
              </Button>
            </div>
            <Link
              href="/galerie"
              className="mt-2 rounded-md px-3 py-2.5 text-sm font-medium text-sage-700 hover:bg-sage-50"
            >
              {t('galerie')} →
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
