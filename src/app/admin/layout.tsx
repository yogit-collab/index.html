import type { Metadata } from 'next';
import { Cormorant_Garamond, Inter } from 'next/font/google';
import { AuthProvider } from '@/components/providers';
import { AdminNav } from '@/components/admin/admin-nav';
import { requireAdmin } from '@/lib/admin';
import { Logo } from '@/components/site/logo';

const serif = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500', '600'],
  variable: '--font-serif',
  display: 'swap',
});
const sans = Inter({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });

export const metadata: Metadata = {
  title: 'Administration — École les Rosiers',
  robots: { index: false, follow: false, nocache: true },
};

// L'admin est hors du segment [locale] : il rend son propre html/body,
// est protégé par requireAdmin, et n'affiche jamais le header/footer public.
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();

  return (
    <html lang="fr" className={`${serif.variable} ${sans.variable}`} suppressHydrationWarning>
      <body className="min-h-screen bg-cream-100">
        <AuthProvider>
          <div className="flex min-h-screen flex-col lg:flex-row">
            {/* Barre latérale */}
            <aside className="flex shrink-0 flex-col gap-6 bg-sage-900 p-5 lg:w-64">
              <div className="[&_span]:text-cream-50 [&_.text-ink]:text-cream-50">
                <Logo />
              </div>
              <AdminNav />
            </aside>

            {/* Contenu */}
            <div className="flex-1 overflow-x-hidden">
              <div className="mx-auto max-w-5xl px-5 py-8 sm:px-8 sm:py-10">{children}</div>
            </div>
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}
