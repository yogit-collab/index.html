import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { AccountStatus, AlbumStatus } from '@/lib/constants';
import { requireAdmin } from '@/lib/admin';
import { isAccessRequestFormEnabled } from '@/lib/settings';
import {
  UserCheck,
  Images,
  ClipboardList,
  AlertTriangle,
  ArrowRight,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AdminHome() {
  const session = await requireAdmin();

  const [pendingCount, approvedCount, draftAlbums, publishedAlbums, newPreins, formEnabled] =
    await Promise.all([
      prisma.user.count({ where: { status: AccountStatus.PENDING, role: 'PARENT' } }),
      prisma.user.count({ where: { status: AccountStatus.APPROVED, role: 'PARENT' } }),
      prisma.album.count({ where: { status: AlbumStatus.DRAFT } }),
      prisma.album.count({ where: { status: AlbumStatus.PUBLISHED } }),
      prisma.preinscription.count({ where: { handled: false } }),
      isAccessRequestFormEnabled(),
    ]);

  const cards = [
    {
      href: '/fr/admin/acces',
      icon: UserCheck,
      label: 'Demandes en attente',
      value: pendingCount,
      hint: `${approvedCount} parent(s) approuvé(s)`,
      highlight: pendingCount > 0,
    },
    {
      href: '/fr/admin/galerie',
      icon: Images,
      label: 'Albums',
      value: `${publishedAlbums} publiés`,
      hint: `${draftAlbums} en brouillon`,
    },
    {
      href: '/fr/admin/preinscriptions',
      icon: ClipboardList,
      label: 'Pré-inscriptions à traiter',
      value: newPreins,
      hint: 'Nouvelles demandes',
      highlight: newPreins > 0,
    },
  ];

  return (
    <div>
      <header className="mb-8">
        <h1 className="font-serif text-3xl text-ink">Bonjour, {session.user.name}</h1>
        <p className="mt-1 text-ink-soft">Tableau de bord — École les Rosiers</p>
      </header>

      {session.user.mustChangePassword && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-terracotta-200 bg-terracotta-50 p-4">
          <AlertTriangle className="mt-0.5 size-5 shrink-0 text-terracotta-600" />
          <div className="text-sm">
            <p className="font-medium text-terracotta-700">Changez votre mot de passe</p>
            <p className="text-ink-soft">
              Ce compte utilise le mot de passe initial.{' '}
              <Link href="/fr/admin/compte" className="font-medium underline">
                Le modifier maintenant
              </Link>
              .
            </p>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.href}
              href={c.href}
              className={`group rounded-2xl border bg-white p-6 shadow-soft transition-shadow hover:shadow-lift ${
                c.highlight ? 'border-terracotta-200' : 'border-sage-100'
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`inline-flex size-10 items-center justify-center rounded-xl ${
                    c.highlight
                      ? 'bg-terracotta-50 text-terracotta-600'
                      : 'bg-sage-50 text-sage-700'
                  }`}
                >
                  <Icon className="size-5" />
                </span>
                <ArrowRight className="size-4 text-sage-300 transition-transform group-hover:translate-x-1" />
              </div>
              <p className="mt-4 font-serif text-3xl text-ink">{c.value}</p>
              <p className="text-sm font-medium text-ink">{c.label}</p>
              <p className="text-xs text-ink-muted">{c.hint}</p>
            </Link>
          );
        })}
      </div>

      <div className="mt-6 rounded-2xl border border-sage-100 bg-white p-6 shadow-soft">
        <h2 className="font-serif text-xl text-ink">État du formulaire de demande d’accès</h2>
        <p className="mt-1 text-sm text-ink-soft">
          {formEnabled
            ? 'Les parents peuvent demander un accès à la galerie en ligne.'
            : 'Le formulaire public est désactivé. Vous créez les comptes vous-même.'}
        </p>
        <Link
          href="/fr/admin/acces"
          className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-sage-700 hover:text-sage-900"
        >
          Gérer les accès <ArrowRight className="size-4" />
        </Link>
      </div>
    </div>
  );
}
