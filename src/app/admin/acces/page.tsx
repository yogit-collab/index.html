import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/admin';
import { AccountStatus } from '@/lib/constants';
import { isAccessRequestFormEnabled } from '@/lib/settings';
import {
  UserActions,
  FormToggle,
  CreateAccountForm,
} from '@/components/admin/access-controls';
import { Clock, CheckCircle2, Ban } from 'lucide-react';

export const dynamic = 'force-dynamic';

const localeMap = 'fr-FR';

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; cls: string; icon: React.ReactNode }> = {
    [AccountStatus.PENDING]: {
      label: 'En attente',
      cls: 'bg-gold-200/40 text-gold-500 ring-gold-200',
      icon: <Clock className="size-3.5" />,
    },
    [AccountStatus.APPROVED]: {
      label: 'Approuvé',
      cls: 'bg-sage-50 text-sage-700 ring-sage-100',
      icon: <CheckCircle2 className="size-3.5" />,
    },
    [AccountStatus.SUSPENDED]: {
      label: 'Suspendu',
      cls: 'bg-terracotta-50 text-terracotta-700 ring-terracotta-100',
      icon: <Ban className="size-3.5" />,
    },
  };
  const s = map[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${s.cls}`}>
      {s.icon}
      {s.label}
    </span>
  );
}

export default async function AccesPage() {
  await requireAdmin();
  const [users, formEnabled] = await Promise.all([
    prisma.user.findMany({
      where: { role: 'PARENT' },
      orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
    }),
    isAccessRequestFormEnabled(),
  ]);

  const pending = users.filter((u) => u.status === AccountStatus.PENDING);
  const others = users.filter((u) => u.status !== AccountStatus.PENDING);
  const fmt = (d: Date) => new Intl.DateTimeFormat(localeMap, { dateStyle: 'medium' }).format(d);

  return (
    <div>
      <header className="mb-8">
        <h1 className="font-serif text-3xl text-ink">Demandes d’accès</h1>
        <p className="mt-1 text-ink-soft">
          Aucun accès n’est accordé automatiquement. Vous approuvez chaque compte individuellement.
        </p>
      </header>

      {/* Réglage du formulaire public */}
      <div className="mb-8 flex items-center justify-between gap-4 rounded-2xl border border-sage-100 bg-white p-5 shadow-soft">
        <div>
          <p className="font-medium text-ink">Formulaire de demande d’accès public</p>
          <p className="text-sm text-ink-soft">
            {formEnabled
              ? 'Activé — les parents peuvent demander un accès en ligne.'
              : 'Désactivé — seuls les comptes que vous créez existent.'}
          </p>
        </div>
        <FormToggle enabled={formEnabled} />
      </div>

      <div className="mb-8">
        <CreateAccountForm />
      </div>

      {/* En attente */}
      <section className="mb-10">
        <h2 className="mb-4 flex items-center gap-2 font-serif text-xl text-ink">
          En attente
          {pending.length > 0 && (
            <span className="rounded-full bg-terracotta-500 px-2 py-0.5 text-xs font-medium text-white">
              {pending.length}
            </span>
          )}
        </h2>
        {pending.length === 0 ? (
          <p className="rounded-xl border border-sage-100 bg-white p-6 text-sm text-ink-muted">
            Aucune demande en attente.
          </p>
        ) : (
          <ul className="space-y-3">
            {pending.map((u) => (
              <li
                key={u.id}
                className="flex flex-col gap-3 rounded-xl border border-gold-200 bg-white p-5 shadow-soft sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-medium text-ink">{u.name}</p>
                  <p className="text-sm text-ink-soft">{u.email}</p>
                  <p className="mt-1 text-sm text-ink-muted">
                    Enfant : {u.childName || '—'} · Classe : {u.childClass || '—'} · Demande du{' '}
                    {fmt(u.createdAt)}
                  </p>
                </div>
                <UserActions userId={u.id} status={u.status} />
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Comptes existants */}
      <section>
        <h2 className="mb-4 font-serif text-xl text-ink">Comptes</h2>
        {others.length === 0 ? (
          <p className="rounded-xl border border-sage-100 bg-white p-6 text-sm text-ink-muted">
            Aucun compte pour le moment.
          </p>
        ) : (
          <div className="overflow-hidden rounded-xl border border-sage-100 bg-white shadow-soft">
            <ul className="divide-y divide-sage-100">
              {others.map((u) => (
                <li
                  key={u.id}
                  className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <div className="flex items-center gap-2.5">
                      <p className="font-medium text-ink">{u.name}</p>
                      <StatusBadge status={u.status} />
                    </div>
                    <p className="text-sm text-ink-soft">{u.email}</p>
                    <p className="mt-0.5 text-sm text-ink-muted">
                      Enfant : {u.childName || '—'} · Classe : {u.childClass || '—'}
                    </p>
                  </div>
                  <UserActions userId={u.id} status={u.status} />
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}
