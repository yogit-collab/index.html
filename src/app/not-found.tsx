import Link from 'next/link';

// Not-found racine (hors segment [locale]) : doit fournir ses propres html/body
// car le layout racine est un simple pass-through.
export default function RootNotFound() {
  return (
    <html lang="fr">
      <body
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: 'system-ui, sans-serif',
          background: 'hsl(40 33% 97%)',
          color: 'hsl(158 18% 14%)',
          textAlign: 'center',
          padding: '2rem',
        }}
      >
        <h1 style={{ fontSize: '3rem', margin: 0 }}>404</h1>
        <p>Page introuvable.</p>
        <Link href="/fr" style={{ color: 'hsl(152 24% 32%)', marginTop: '1rem' }}>
          Retour à l’accueil
        </Link>
      </body>
    </html>
  );
}
