import { Reveal } from '@/components/ui/reveal';
import { ImageFrame } from './image-frame';
import { cn } from '@/lib/utils';

/** Section standard avec rythme vertical constant. */
export function Section({
  children,
  className,
  muted = false,
}: {
  children: React.ReactNode;
  className?: string;
  muted?: boolean;
}) {
  return (
    <section className={cn('section', muted && 'bg-accent/25', className)}>
      <div className="container">{children}</div>
    </section>
  );
}

/** Bloc alterné texte/image (mise en page inversable, gère le RTL nativement). */
export function FeatureRow({
  eyebrow,
  title,
  children,
  imageLabel,
  tone = 'sage',
  reverse = false,
}: {
  eyebrow?: string;
  title: string;
  children: React.ReactNode;
  imageLabel?: string;
  tone?: 'sage' | 'terracotta' | 'gold' | 'cream';
  reverse?: boolean;
}) {
  return (
    <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
      <Reveal className={cn(reverse && 'lg:order-2')}>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h2 className="mt-4 text-h2 text-balance">{title}</h2>
        <div className="prose-rosiers mt-5">{children}</div>
      </Reveal>
      <Reveal delay={120} className={cn(reverse && 'lg:order-1')}>
        <ImageFrame alt={title} aspect="aspect-[4/3]" tone={tone} label={imageLabel} />
      </Reveal>
    </div>
  );
}

/** Grille de « cartes valeur » avec icône. */
export function ValueGrid({
  items,
}: {
  items: { title: string; text: string; icon?: React.ReactNode }[];
}) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item, i) => (
        <Reveal key={i} delay={i * 90}>
          <div className="h-full rounded-2xl border border-sage-100 bg-card p-7 shadow-soft">
            {item.icon && (
              <span className="inline-flex size-11 items-center justify-center rounded-xl bg-sage-50 text-sage-700 ring-1 ring-sage-100">
                {item.icon}
              </span>
            )}
            <h3 className="mt-5 font-serif text-xl text-ink">{item.title}</h3>
            <p className="mt-2.5 text-sm leading-relaxed text-ink-soft">{item.text}</p>
          </div>
        </Reveal>
      ))}
    </div>
  );
}

/** Emploi du temps / journée type : timeline verticale. */
export function Timeline({
  items,
}: {
  items: { time: string; title: string; text?: string }[];
}) {
  return (
    <ol className="relative space-y-8 border-s-2 border-sage-100 ps-8">
      {items.map((item, i) => (
        <Reveal as="li" key={i} delay={i * 70} className="relative">
          <span className="absolute -start-[2.6rem] top-1 inline-flex size-5 items-center justify-center rounded-full bg-terracotta-400 ring-4 ring-cream-50" />
          <p className="font-serif text-lg text-sage-700">{item.time}</p>
          <h3 className="mt-1 font-medium text-ink">{item.title}</h3>
          {item.text && <p className="mt-1 text-sm text-ink-soft">{item.text}</p>}
        </Reveal>
      ))}
    </ol>
  );
}
