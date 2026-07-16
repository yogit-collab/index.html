'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { saveArticle, deleteArticle } from '@/app/admin/actions';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, X, Pencil, Trash2, Eye, EyeOff } from 'lucide-react';

type Article = {
  id: string;
  title: string;
  excerpt: string;
  body: string;
  published: boolean;
};

export function ArticleEditor({ articles }: { articles: Article[] }) {
  const [editing, setEditing] = useState<Article | null>(null);
  const [creating, setCreating] = useState(false);

  return (
    <div className="space-y-6">
      {!creating && !editing && (
        <Button onClick={() => setCreating(true)}>
          <Plus className="size-4" /> Nouvelle actualité
        </Button>
      )}

      {(creating || editing) && (
        <ArticleForm
          article={editing}
          onClose={() => {
            setCreating(false);
            setEditing(null);
          }}
        />
      )}

      <ul className="space-y-3">
        {articles.map((a) => (
          <li
            key={a.id}
            className="flex flex-col gap-3 rounded-xl border border-sage-100 bg-white p-5 shadow-soft sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <div className="flex items-center gap-2">
                <p className="font-medium text-ink">{a.title}</p>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
                    a.published ? 'bg-sage-50 text-sage-700' : 'bg-gold-200/40 text-gold-500'
                  }`}
                >
                  {a.published ? <Eye className="size-3" /> : <EyeOff className="size-3" />}
                  {a.published ? 'Publié' : 'Brouillon'}
                </span>
              </div>
              <p className="mt-0.5 line-clamp-1 text-sm text-ink-soft">{a.excerpt}</p>
            </div>
            <ArticleRowActions article={a} onEdit={() => setEditing(a)} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function ArticleRowActions({ article, onEdit }: { article: Article; onEdit: () => void }) {
  const [pending, start] = useTransition();
  return (
    <div className="flex gap-2">
      <Button size="sm" variant="outline" onClick={onEdit}>
        <Pencil className="size-4" /> Modifier
      </Button>
      <Button
        size="sm"
        variant="ghost"
        disabled={pending}
        onClick={() => {
          if (confirm('Supprimer cette actualité ?')) start(() => deleteArticle(article.id));
        }}
        className="text-destructive hover:bg-destructive/5"
      >
        <Trash2 className="size-4" />
      </Button>
    </div>
  );
}

function ArticleForm({ article, onClose }: { article: Article | null; onClose: () => void }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  return (
    <form
      action={(fd) =>
        start(async () => {
          setError(null);
          const res = await saveArticle(fd);
          if (res?.ok) {
            onClose();
            router.refresh();
          } else {
            setError(res?.error || 'Erreur');
          }
        })
      }
      className="rounded-2xl border border-sage-100 bg-white p-6 shadow-soft"
    >
      <div className="flex items-center justify-between">
        <h3 className="font-serif text-xl text-ink">
          {article ? 'Modifier l’actualité' : 'Nouvelle actualité'}
        </h3>
        <button type="button" onClick={onClose} className="text-ink-muted hover:text-ink">
          <X className="size-5" />
        </button>
      </div>
      {article && <input type="hidden" name="id" value={article.id} />}
      {error && <p className="mt-3 text-sm text-destructive">{error}</p>}
      <div className="mt-4 space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="ar-title">Titre</Label>
          <Input id="ar-title" name="title" defaultValue={article?.title} required />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="ar-excerpt">Résumé (une phrase)</Label>
          <Input id="ar-excerpt" name="excerpt" defaultValue={article?.excerpt} required />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="ar-body">Contenu</Label>
          <Textarea id="ar-body" name="body" rows={8} defaultValue={article?.body} required />
        </div>
        <label className="flex items-center gap-2 text-sm text-ink-soft">
          <input
            type="checkbox"
            name="published"
            defaultChecked={article?.published}
            className="accent-sage-600"
          />
          Publier immédiatement (visible sur le site public)
        </label>
      </div>
      <div className="mt-5">
        <Button type="submit" disabled={pending}>
          {pending ? '…' : 'Enregistrer'}
        </Button>
      </div>
    </form>
  );
}
