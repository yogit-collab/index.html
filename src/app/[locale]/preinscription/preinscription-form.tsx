'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { useTranslations } from 'next-intl';
import { submitPreinscription, type PreinscriptionState } from './actions';
import { Input, Textarea, Select } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { LEVELS } from '@/lib/constants';
import { CheckCircle2, ShieldCheck, FileText } from 'lucide-react';

const initialState: PreinscriptionState = { ok: false };

function SubmitButton() {
  const { pending } = useFormStatus();
  const t = useTranslations('preinscription');
  return (
    <Button type="submit" size="lg" disabled={pending} className="w-full sm:w-auto">
      {pending ? '…' : t('submit')}
    </Button>
  );
}

export function PreinscriptionForm() {
  const t = useTranslations('preinscription');
  const [state, formAction] = useFormState(submitPreinscription, initialState);

  if (state.ok) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-sage-100 bg-sage-50 p-10 text-center shadow-soft">
        <CheckCircle2 className="mx-auto size-14 text-sage-600" />
        <h2 className="mt-5 font-serif text-2xl text-ink">{t('success.title')}</h2>
        <p className="mt-3 text-ink-soft">{t('success.text')}</p>
        <Button asChild variant="secondary" className="mt-6">
          <a href="https://wa.me/212537629060" target="_blank" rel="noopener noreferrer">
            WhatsApp
          </a>
        </Button>
      </div>
    );
  }

  return (
    <form action={formAction} className="mx-auto max-w-2xl space-y-10">
      {state.error && (
        <p className="rounded-md border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {state.error}
        </p>
      )}

      {/* Enfant */}
      <fieldset className="space-y-5">
        <legend className="font-serif text-xl text-ink">{t('sections.enfant')}</legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="childFirstName">{t('fields.childFirstName')} *</Label>
            <Input id="childFirstName" name="childFirstName" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="childLastName">{t('fields.childLastName')} *</Label>
            <Input id="childLastName" name="childLastName" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="childBirthDate">{t('fields.childBirthDate')} *</Label>
            <Input id="childBirthDate" name="childBirthDate" type="date" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="level">{t('fields.level')} *</Label>
            <Select id="level" name="level" required defaultValue="">
              <option value="" disabled>
                {t('fields.levelPlaceholder')}
              </option>
              {LEVELS.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </Select>
          </div>
        </div>
      </fieldset>

      {/* Parents */}
      <fieldset className="space-y-5">
        <legend className="font-serif text-xl text-ink">{t('sections.parents')}</legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="parentName">{t('fields.parentName')} *</Label>
            <Input id="parentName" name="parentName" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="parentEmail">{t('fields.parentEmail')} *</Label>
            <Input id="parentEmail" name="parentEmail" type="email" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="parentPhone">{t('fields.parentPhone')} *</Label>
            <Input id="parentPhone" name="parentPhone" type="tel" dir="ltr" required />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="message">{t('fields.message')}</Label>
            <Textarea id="message" name="message" rows={4} />
          </div>
        </div>
      </fieldset>

      {/* Consentement à l'image */}
      <fieldset className="space-y-4 rounded-2xl border border-gold-200 bg-gold-200/10 p-6">
        <legend className="flex items-center gap-2 px-2 font-serif text-xl text-ink">
          <ShieldCheck className="size-5 text-sage-600" />
          {t('sections.consentement')}
        </legend>
        <p className="text-sm text-ink-soft">{t('consent.intro')}</p>
        <div className="space-y-3">
          <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-sage-100 bg-white p-4 text-sm has-[:checked]:border-sage-400 has-[:checked]:bg-sage-50">
            <input type="radio" name="imageConsent" value="yes" required className="mt-0.5 accent-sage-600" />
            <span className="text-ink-soft">{t('consent.yes')}</span>
          </label>
          <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-sage-100 bg-white p-4 text-sm has-[:checked]:border-sage-400 has-[:checked]:bg-sage-50">
            <input type="radio" name="imageConsent" value="no" className="mt-0.5 accent-sage-600" />
            <span className="text-ink-soft">{t('consent.no')}</span>
          </label>
        </div>
        <p className="text-xs text-ink-muted">{t('consent.note')}</p>
      </fieldset>

      {/* Documents à prévoir */}
      <fieldset className="rounded-2xl border border-sage-100 bg-cream-50 p-6">
        <legend className="flex items-center gap-2 px-2 font-serif text-xl text-ink">
          <FileText className="size-5 text-sage-600" />
          {t('sections.documents')}
        </legend>
        <p className="mt-1 text-sm text-ink-soft">{t('documents.intro')}</p>
        <ul className="mt-3 space-y-2 text-sm text-ink-soft">
          {t.raw('documents.list').map((doc: string, i: number) => (
            <li key={i} className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-sage-500" />
              {doc}
            </li>
          ))}
        </ul>
      </fieldset>

      <SubmitButton />
    </form>
  );
}
