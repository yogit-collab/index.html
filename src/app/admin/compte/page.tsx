import { requireAdmin } from '@/lib/admin';
import { PasswordForm } from '@/components/admin/password-form';
import { AlertTriangle } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AdminComptePage() {
  const session = await requireAdmin();

  return (
    <div>
      <header className="mb-8">
        <h1 className="font-serif text-3xl text-ink">Mon compte</h1>
        <p className="mt-1 text-ink-soft">{session.user.email}</p>
      </header>

      {session.user.mustChangePassword && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-terracotta-200 bg-terracotta-50 p-4">
          <AlertTriangle className="mt-0.5 size-5 shrink-0 text-terracotta-600" />
          <p className="text-sm text-terracotta-700">
            Ce compte utilise encore le mot de passe initial. Merci de le changer maintenant.
          </p>
        </div>
      )}

      <h2 className="mb-3 font-serif text-xl text-ink">Changer le mot de passe</h2>
      <PasswordForm />
    </div>
  );
}
