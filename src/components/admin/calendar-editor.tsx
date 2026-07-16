'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { createEvent, deleteEvent } from '@/app/admin/actions';
import { CalendarType } from '@/lib/constants';
import { Button } from '@/components/ui/button';
import { Input, Select } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Trash2, Plus } from 'lucide-react';

type Event = {
  id: string;
  title: string;
  type: string;
  startDate: string;
  endDate: string | null;
  note: string | null;
};

const typeLabels: Record<string, string> = {
  [CalendarType.VACANCES]: 'Vacances',
  [CalendarType.REUNION]: 'Réunion parents',
  [CalendarType.EVENEMENT]: 'Événement',
};

export function CalendarEditor({ events }: { events: Event[] }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <form
        action={(fd) =>
          start(async () => {
            setError(null);
            const res = await createEvent(fd);
            if (res?.ok) {
              (document.getElementById('cal-form') as HTMLFormElement)?.reset();
              router.refresh();
            } else setError(res?.error || 'Erreur');
          })
        }
        id="cal-form"
        className="h-fit rounded-2xl border border-sage-100 bg-white p-6 shadow-soft"
      >
        <h2 className="font-serif text-xl text-ink">Ajouter un événement</h2>
        {error && <p className="mt-3 text-sm text-destructive">{error}</p>}
        <div className="mt-4 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="ce-title">Intitulé</Label>
            <Input id="ce-title" name="title" required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ce-type">Type</Label>
            <Select id="ce-type" name="type" defaultValue={CalendarType.EVENEMENT}>
              {Object.entries(typeLabels).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </Select>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="ce-start">Date de début</Label>
              <Input id="ce-start" name="startDate" type="date" required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ce-end">Date de fin (facultatif)</Label>
              <Input id="ce-end" name="endDate" type="date" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ce-note">Note (facultatif)</Label>
            <Input id="ce-note" name="note" />
          </div>
        </div>
        <div className="mt-5">
          <Button type="submit" disabled={pending}>
            <Plus className="size-4" /> Ajouter
          </Button>
        </div>
      </form>

      <div>
        <h2 className="mb-3 font-serif text-xl text-ink">Événements ({events.length})</h2>
        <ul className="space-y-2">
          {events.map((e) => (
            <li
              key={e.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-sage-100 bg-white p-4 shadow-soft"
            >
              <div>
                <p className="text-xs font-medium text-sage-600">{typeLabels[e.type]}</p>
                <p className="font-medium text-ink">{e.title}</p>
                <p className="text-sm text-ink-muted">
                  {new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium' }).format(new Date(e.startDate))}
                  {e.endDate &&
                    ` → ${new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium' }).format(new Date(e.endDate))}`}
                </p>
              </div>
              <DeleteEventButton id={e.id} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function DeleteEventButton({ id }: { id: string }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => start(() => deleteEvent(id))}
      className="text-ink-muted hover:text-destructive"
    >
      <Trash2 className="size-4" />
    </button>
  );
}
