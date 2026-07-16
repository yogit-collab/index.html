import { Reveal } from '@/components/ui/reveal';

/** En-tête d'une page intérieure : eyebrow + titre + chapô, rythme constant. */
export function PageHeader({
  eyebrow,
  title,
  lead,
}: {
  eyebrow: string;
  title: string;
  lead?: string;
}) {
  return (
    <section className="border-b border-sage-100 bg-gradient-to-b from-accent/40 to-background">
      <div className="container py-16 sm:py-20">
        <Reveal className="max-w-3xl">
          <span className="eyebrow">{eyebrow}</span>
          <h1 className="mt-5 text-h1 text-balance">{title}</h1>
          {lead && <p className="mt-5 text-lead text-ink-soft">{lead}</p>}
        </Reveal>
      </div>
    </section>
  );
}
