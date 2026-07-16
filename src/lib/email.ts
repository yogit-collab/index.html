/**
 * Envoi d'e-mails via Resend si RESEND_API_KEY est présent.
 * Sinon, on n'échoue jamais : l'enregistrement en base fait foi et
 * un fallback mailto est proposé côté client.
 */
export async function sendEmail(opts: {
  subject: string;
  html: string;
  replyTo?: string;
}): Promise<{ sent: boolean }> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_EMAIL;
  if (!apiKey || !to) return { sent: false };

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'École les Rosiers <onboarding@resend.dev>',
        to: [to],
        subject: opts.subject,
        html: opts.html,
        reply_to: opts.replyTo,
      }),
    });
    return { sent: res.ok };
  } catch {
    return { sent: false };
  }
}
