import type { Metadata } from 'next';

// noindex sur TOUT l'espace galerie (défense en profondeur avec robots.txt
// et l'en-tête X-Robots-Tag posé par next.config.mjs).
export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false },
  },
};

export default function GalerieLayout({ children }: { children: React.ReactNode }) {
  return children;
}
