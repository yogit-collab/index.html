'use client';

import { useState } from 'react';

/**
 * Affichage d'une photo PRIVÉE.
 * - La source pointe toujours vers /api/media/[id] (jamais next/image statique).
 * - Clic droit / glisser désactivés (dissuasion, la vraie protection est serveur).
 * - Watermark discret optionnel.
 * Rappel : la protection réelle est faite côté serveur par les 3 verrous ;
 * ceci n'est qu'une couche de confort/dissuasion côté client.
 */
export function PrivatePhoto({
  id,
  caption,
  watermark,
}: {
  id: string;
  caption?: string | null;
  watermark?: string;
}) {
  const [loaded, setLoaded] = useState(false);

  return (
    <figure className="group relative overflow-hidden rounded-lg border border-sage-100 bg-sage-50">
      <div className="relative aspect-square">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`/api/media/${id}?v=thumb`}
          alt={caption || 'Photo de la galerie privée'}
          loading="lazy"
          onLoad={() => setLoaded(true)}
          onContextMenu={(e) => e.preventDefault()}
          draggable={false}
          className={`no-save h-full w-full object-cover transition-opacity duration-500 ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
        {watermark && (
          <span className="pointer-events-none absolute bottom-2 end-2 select-none rounded bg-black/25 px-2 py-0.5 text-[0.6rem] font-medium text-white/90 backdrop-blur-sm">
            {watermark}
          </span>
        )}
      </div>
      {caption && (
        <figcaption className="px-3 py-2 text-xs text-ink-soft">{caption}</figcaption>
      )}
    </figure>
  );
}
