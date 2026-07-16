'use server';

import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { sendEmail } from '@/lib/email';
import { isAccessRequestFormEnabled } from '@/lib/settings';

const schema = z.object({
  name: z.string().min(1).max(120),
  email: z.string().email().max(160),
  childName: z.string().min(1).max(120),
  childClass: z.string().min(1).max(60),
  password: z.string().min(8).max(200),
});

export type RequestState = { ok: boolean; error?: string };

/**
 * Demande d'accès à la galerie (VERROU 1).
 * Crée un compte parent en statut PENDING — jamais approuvé automatiquement.
 * Le formulaire peut être désactivé entièrement depuis le dashboard.
 */
export async function requestAccess(
  _prev: RequestState,
  formData: FormData,
): Promise<RequestState> {
  if (!(await isAccessRequestFormEnabled())) {
    return { ok: false, error: 'form-disabled' };
  }

  const parsed = schema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    childName: formData.get('childName'),
    childClass: formData.get('childClass'),
    password: formData.get('password'),
  });
  if (!parsed.success) {
    return { ok: false, error: 'Merci de vérifier les champs (mot de passe : 8 caractères min.).' };
  }

  const data = parsed.data;
  const email = data.email.toLowerCase().trim();

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    // Message neutre : on ne confirme pas l'existence du compte.
    return { ok: true };
  }

  const passwordHash = await bcrypt.hash(data.password, 12);
  await prisma.user.create({
    data: {
      email,
      passwordHash,
      name: data.name,
      role: 'PARENT',
      status: 'PENDING', // VERROU 1 : en attente, aucun accès
      childName: data.childName,
      childClass: data.childClass,
    },
  });

  await sendEmail({
    subject: `Demande d'accès galerie — ${data.name}`,
    replyTo: email,
    html: `
      <h2>Nouvelle demande d'accès à la galerie</h2>
      <p><strong>Parent :</strong> ${data.name} (${email})</p>
      <p><strong>Enfant :</strong> ${data.childName} — classe ${data.childClass}</p>
      <p>À approuver depuis le tableau de bord (/admin).</p>
    `,
  });

  return { ok: true };
}
