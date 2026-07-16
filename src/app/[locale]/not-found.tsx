import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { Button } from '@/components/ui/button';

export default function LocaleNotFound() {
  const t = useTranslations('errors.notFound');
  return (
    <div className="container flex min-h-[60vh] flex-col items-center justify-center py-24 text-center">
      <p className="font-serif text-7xl text-sage-300">404</p>
      <h1 className="mt-4 text-h2">{t('title')}</h1>
      <p className="mt-3 max-w-md text-ink-soft">{t('text')}</p>
      <Button asChild className="mt-8">
        <Link href="/">{t('back')}</Link>
      </Button>
    </div>
  );
}
