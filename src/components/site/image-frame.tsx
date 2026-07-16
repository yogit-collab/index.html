import Image from 'next/image';
import { cn } from '@/lib/utils';

/**
 * Cadre d'image de la ZONE PUBLIQUE.
 * ----------------------------------
 * Rappel : aucune image publique ne doit comporter de visage identifiable.
 * En l'absence de vraie photo (fournie plus tard par l'école), on affiche un
 * placeholder sobre (dégradé + motif), jamais une photo de personne.
 *
 * `src` est optionnel : quand l'école déposera ses images via /admin/medias/site,
 * elles pourront être passées ici. Sinon, placeholder élégant.
 */
export function ImageFrame({
  src,
  alt,
  className,
  aspect = 'aspect-[4/3]',
  label,
  priority = false,
  tone = 'sage',
}: {
  src?: string;
  alt: string;
  className?: string;
  aspect?: string;
  label?: string;
  priority?: boolean;
  tone?: 'sage' | 'terracotta' | 'gold' | 'cream';
}) {
  const tones: Record<string, string> = {
    sage: 'from-sage-100 to-sage-200 text-sage-500',
    terracotta: 'from-terracotta-50 to-terracotta-100 text-terracotta-400',
    gold: 'from-gold-200/40 to-gold-300/40 text-gold-500',
    cream: 'from-cream-100 to-accent text-sage-400',
  };

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-xl border border-sage-100 shadow-soft',
        aspect,
        className,
      )}
    >
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover"
          priority={priority}
        />
      ) : (
        <div
          className={cn(
            'flex h-full w-full items-center justify-center bg-gradient-to-br',
            tones[tone],
          )}
          role="img"
          aria-label={alt}
        >
          {/* motif discret : trames de points */}
          <svg className="absolute inset-0 h-full w-full opacity-[0.08]" aria-hidden="true">
            <defs>
              <pattern id="dots" width="24" height="24" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1.5" fill="currentColor" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#dots)" />
          </svg>
          <span className="relative z-10 flex flex-col items-center gap-2 px-6 text-center">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M4 16l4-5 3 3.5L15 9l5 7M4 20h16M4 4h16v16H4z"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {label && (
              <span className="text-xs font-medium uppercase tracking-wider opacity-70">
                {label}
              </span>
            )}
          </span>
        </div>
      )}
    </div>
  );
}
