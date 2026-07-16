import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/admin';
import { CalendarEditor } from '@/components/admin/calendar-editor';

export const dynamic = 'force-dynamic';

export default async function AdminCalendrierPage() {
  await requireAdmin();
  const events = await prisma.calendarEvent.findMany({ orderBy: { startDate: 'asc' } });

  return (
    <div>
      <header className="mb-8">
        <h1 className="font-serif text-3xl text-ink">Calendrier scolaire</h1>
        <p className="mt-1 text-ink-soft">Vacances, réunions de parents et événements.</p>
      </header>
      <CalendarEditor
        events={events.map((e) => ({
          id: e.id,
          title: e.title,
          type: e.type,
          startDate: e.startDate.toISOString(),
          endDate: e.endDate ? e.endDate.toISOString() : null,
          note: e.note,
        }))}
      />
    </div>
  );
}
