import { cn } from '@/lib/utils';

/**
 * Identité visuelle des Rosiers : une marque-mot avec un motif de rosier
 * stylisé (feuilles + bouton), dessiné à la main en SVG. Pas de template.
 */
export function Logo({
  className,
  showText = true,
}: {
  className?: string;
  showText?: boolean;
}) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <svg
        width="34"
        height="40"
        viewBox="0 0 34 40"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* tige */}
        <path d="M17 39V17" stroke="hsl(152 24% 32%)" strokeWidth="1.6" strokeLinecap="round" />
        {/* feuille gauche */}
        <path
          d="M17 28C13.5 28 8 26 6.5 21C11 20.5 15.5 22.5 17 27Z"
          fill="hsl(148 22% 60%)"
        />
        {/* feuille droite */}
        <path
          d="M17 24C20.5 24 26 22 27.5 17C23 16.5 18.5 18.5 17 23Z"
          fill="hsl(150 24% 48%)"
        />
        {/* bouton de rose (pétales) */}
        <path
          d="M17 3C20.5 3 23 5.6 23 9C23 13 20 16 17 17.5C14 16 11 13 11 9C11 5.6 13.5 3 17 3Z"
          fill="hsl(14 55% 60%)"
        />
        <path
          d="M17 6.5C18.8 6.5 20 7.9 20 9.8C20 11.9 18.4 13.6 17 14.5C15.6 13.6 14 11.9 14 9.8C14 7.9 15.2 6.5 17 6.5Z"
          fill="hsl(18 55% 91%)"
        />
        <circle cx="17" cy="10" r="1.4" fill="hsl(38 50% 58%)" />
      </svg>
      {showText && (
        <span className="flex flex-col leading-none">
          <span className="font-serif text-xl font-semibold tracking-tight text-ink">
            École les Rosiers
          </span>
          <span className="mt-0.5 text-[0.62rem] font-medium uppercase tracking-[0.22em] text-terracotta-600">
            Témara · Trilingue
          </span>
        </span>
      )}
    </span>
  );
}
