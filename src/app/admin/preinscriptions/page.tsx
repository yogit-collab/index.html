import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/admin';
import { PreinscriptionToggle } from '@/components/admin/preinscription-toggle';
import { Mail, Phone, Camera, CameraOff } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AdminPreinscriptionsPage() {
  await requireAdmin();
  const items = await prisma.preinscription.findMany({ orderBy: { createdAt: 'desc' } });
  const fmt = (d: Date) => new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium' }).format(d);

  return (
    <div>
      <header className="mb-8">
        <h1 className="font-serif text-3xl text-ink">Pré-inscriptions</h1>
        <p className="mt-1 text-ink-soft">Les demandes reçues via le formulaire public.</p>
      </header>

      {items.length === 0 ? (
        <p className="rounded-xl border border-sage-100 bg-white p-8 text-center text-sm text-ink-muted">
          Aucune pré-inscription pour le moment.
        </p>
      ) : (
        <ul className="space-y-4">
          {items.map((p) => (
            <li
              key={p.id}
              className={`rounded-2xl border bg-white p-6 shadow-soft ${
                p.handled ? 'border-sage-100 opacity-70' : 'border-gold-200'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="font-serif text-xl text-ink">
                    {p.childFirstName} {p.childLastName}
                  </h2>
                  <p className="text-sm text-ink-soft">
                    Niveau souhaité : <strong>{p.level}</strong> · Né(e) le {p.childBirthDate}
                  </p>
                  <p className="mt-1 text-xs text-ink-muted">Reçue le {fmt(p.createdAt)}</p>
                </div>
                <PreinscriptionToggle id={p.id} handled={p.handled} />
              </div>

              <div className="mt-4 grid gap-2 border-t border-sage-100 pt-4 text-sm sm:grid-cols-2">
                <p className="text-ink-soft">
                  <span className="text-ink-muted">Parent :</span> {p.parentName}
                </p>
                <p className="inline-flex items-center gap-1.5 text-ink-soft">
                  <Mail className="size-4 text-sage-500" />
                  <a href={`mailto:${p.parentEmail}`} className="hover:underline">
                    {p.parentEmail}
                  </a>
                </p>
                <p className="inline-flex items-center gap-1.5 text-ink-soft">
                  <Phone className="size-4 text-sage-500" />
                  <a href={`tel:${p.parentPhone}`} className="hover:underline" dir="ltr">
                    {p.parentPhone}
                  </a>
                </p>
                <p className="inline-flex items-center gap-1.5 text-ink-soft">
                  {p.imageConsent ? (
                    <>
                      <Camera className="size-4 text-sage-600" /> Consentement image : oui
                    </>
                  ) : (
                    <>
                      <CameraOff className="size-4 text-terracotta-600" /> Consentement image : non
                    </>
                  )}
                </p>
              </div>
              {p.message && (
                <p className="mt-3 rounded-lg bg-sage-50 p-3 text-sm text-ink-soft">{p.message}</p>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
