import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://ecole-les-rosiers.ma'),
  title: {
    default: 'École les Rosiers — École trilingue à Témara',
    template: '%s — École les Rosiers',
  },
};

// Layout racine « pass-through » : c'est le layout [locale] qui rend <html>/<body>
// afin de poser correctement lang + dir (indispensable au RTL arabe).
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
