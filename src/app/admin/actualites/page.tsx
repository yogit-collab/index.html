import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/admin';
import { ArticleEditor } from '@/components/admin/article-editor';

export const dynamic = 'force-dynamic';

export default async function AdminActualitesPage() {
  await requireAdmin();
  const articles = await prisma.article.findMany({ orderBy: { createdAt: 'desc' } });

  return (
    <div>
      <header className="mb-8">
        <h1 className="font-serif text-3xl text-ink">Actualités</h1>
        <p className="mt-1 text-ink-soft">Rédigez et publiez les nouvelles de l’école.</p>
      </header>
      <ArticleEditor
        articles={articles.map((a) => ({
          id: a.id,
          title: a.title,
          excerpt: a.excerpt,
          body: a.body,
          published: a.published,
        }))}
      />
    </div>
  );
}
