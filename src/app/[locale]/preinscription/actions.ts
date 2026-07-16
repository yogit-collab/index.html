'use server';

import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { sendEmail } from '@/lib/email';
import { LEVELS } from '@/lib/constants';

const schema = z.object({
  childFirstName: z.string().min(1).max(80),
  childLastName: z.string().min(1).max(80),
  childBirthDate: z.string().min(1).max(20),
  level: z.enum(LEVELS),
  parentName: z.string().min(1).max(120),
  parentEmail: z.string().email().max(160),
  parentPhone: z.string().min(6).max(40),
  message: z.string().max(2000).optional().or(z.literal('')),
  // Le consentement est un choix explicite oui/non (radio obligatoire).
  imageConsent: z.enum(['yes', 'no']),
});

export type PreinscriptionState = {
  ok: boolean;
  error?: string;
};

export async function submitPreinscription(
  _prev: PreinscriptionState,
  formData: FormData,
): Promise<PreinscriptionState> {
  const parsed = schema.safeParse({
    childFirstName: formData.get('childFirstName'),
    childLastName: formData.get('childLastName'),
    childBirthDate: formData.get('childBirthDate'),
    level: formData.get('level'),
    parentName: formData.get('parentName'),
    parentEmail: formData.get('parentEmail'),
    parentPhone: formData.get('parentPhone'),
    message: formData.get('message') ?? '',
    imageConsent: formData.get('imageConsent'),
  });

  if (!parsed.success) {
    return { ok: false, error: 'Merci de vérifier les champs obligatoires du formulaire.' };
  }

  const data = parsed.data;

  await prisma.preinscription.create({
    data: {
      childFirstName: data.childFirstName,
      childLastName: data.childLastName,
      childBirthDate: data.childBirthDate,
      level: data.level,
      parentName: data.parentName,
      parentEmail: data.parentEmail,
      parentPhone: data.parentPhone,
      message: data.message || null,
      imageConsent: data.imageConsent === 'yes',
    },
  });

  // Notification e-mail (best-effort, ne bloque jamais).
  await sendEmail({
    subject: `Pré-inscription — ${data.childFirstName} ${data.childLastName} (${data.level})`,
    replyTo: data.parentEmail,
    html: `
      <h2>Nouvelle demande de pré-inscription</h2>
      <p><strong>Enfant :</strong> ${data.childFirstName} ${data.childLastName} — né(e) le ${data.childBirthDate}</p>
      <p><strong>Niveau souhaité :</strong> ${data.level}</p>
      <p><strong>Parent :</strong> ${data.parentName}</p>
      <p><strong>Email :</strong> ${data.parentEmail}</p>
      <p><strong>Téléphone :</strong> ${data.parentPhone}</p>
      <p><strong>Consentement à l'image :</strong> ${data.imageConsent === 'yes' ? 'Oui' : 'Non (refus respecté)'}</p>
      ${data.message ? `<p><strong>Message :</strong><br/>${data.message}</p>` : ''}
    `,
  });

  return { ok: true };
}
