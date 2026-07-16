'use client';

import { useState, useRef, useEffect } from 'react';
import { useLocale } from 'next-intl';
import { usePathname, useRouter } from '@/i18n/routing';
import { locales, localeNames, type Locale } from '@/i18n/routing';
import { Globe, Check, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const locale = useLocale() as Locale;
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  function switchTo(next: Locale) {
    setOpen(false);
    // Conserve la page courante, change seulement la langue (et donc le dir).
    router.replace(pathname, { locale: next });
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={cn(
          'inline-flex items-center gap-1.5 rounded-md border border-sage-200 bg-white/70 px-3 py-2 text-sm font-medium text-sage-800 transition-colors hover:bg-sage-50',
          compact && 'px-2.5 py-1.5',
        )}
      >
        <Globe className="size-4" />
        <span>{locale.toUpperCase()}</span>
        <ChevronDown className={cn('size-3.5 transition-transform', open && 'rotate-180')} />
      </button>
      {open && (
        <ul
          role="listbox"
          className="absolute end-0 z-50 mt-2 w-44 overflow-hidden rounded-lg border border-sage-100 bg-white py-1 shadow-lift"
        >
          {locales.map((l) => (
            <li key={l}>
              <button
                type="button"
                role="option"
                aria-selected={l === locale}
                onClick={() => switchTo(l)}
                className={cn(
                  'flex w-full items-center justify-between px-4 py-2.5 text-sm transition-colors hover:bg-sage-50',
                  l === locale ? 'text-sage-900 font-medium' : 'text-ink-soft',
                )}
              >
                <span className={l === 'ar' ? 'font-arabic text-base' : ''}>
                  {localeNames[l]}
                </span>
                {l === locale && <Check className="size-4 text-terracotta-500" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
