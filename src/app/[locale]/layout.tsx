import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import { Cormorant_Garamond, Inter, Tajawal } from 'next/font/google';
import { locales, localeDirection, type Locale } from '@/i18n/routing';
import { SiteHeader } from '@/components/site/site-header';
import { SiteFooter } from '@/components/site/site-footer';
import { WhatsAppButton } from '@/components/site/whatsapp-button';
import { AuthProvider } from '@/components/providers';

const serif = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-serif',
  display: 'swap',
});
const sans = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});
const arabic = Tajawal({
  subsets: ['arabic'],
  weight: ['400', '500', '700'],
  variable: '--font-arabic',
  display: 'swap',
});

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: { locale: Locale };
}): Promise<Metadata> {
  const t = await getTranslations({ locale: params.locale, namespace: 'meta' });
  const alternates: Record<string, string> = {};
  for (const l of locales) alternates[l] = `/${l}`;
  return {
    title: `${t('schoolName')} — ${t('tagline')}`,
    description: `${t('schoolName')}, ${t('tagline')} à ${t('city')}.`,
    alternates: { languages: alternates, canonical: `/${params.locale}` },
    openGraph: {
      title: t('schoolName'),
      description: t('tagline'),
      locale: params.locale,
      type: 'website',
    },
  };
}

export default async function LocaleLayout({
  children,
  params: { locale },
}: {
  children: React.ReactNode;
  params: { locale: Locale };
}) {
  if (!locales.includes(locale)) notFound();
  setRequestLocale(locale);

  const messages = await getMessages();
  const dir = localeDirection[locale];

  return (
    <html
      lang={locale}
      dir={dir}
      className={`${serif.variable} ${sans.variable} ${arabic.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-background text-foreground">
        <AuthProvider>
          <NextIntlClientProvider messages={messages}>
            <a
              href="#contenu"
              className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
            >
              Aller au contenu
            </a>
            <SiteHeader locale={locale} />
            <main id="contenu">{children}</main>
            <SiteFooter locale={locale} />
            <WhatsAppButton />
          </NextIntlClientProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
