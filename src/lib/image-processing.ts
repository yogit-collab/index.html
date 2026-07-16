import sharp from 'sharp';

/**
 * Traitement des images uploadées.
 * - Conversion HEIC (iPhone) -> JPEG.
 * - Redimensionnement (grand format + vignette).
 * - Suppression des métadonnées EXIF (géolocalisation !) : sharp NE recopie PAS
 *   les métadonnées par défaut, donc l'EXIF est retiré à la ré-écriture.
 */

const MAX_FULL_DIMENSION = 1800;
const THUMB_DIMENSION = 480;

export const ACCEPTED_MIME = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
]);

export const ACCEPTED_EXT = new Set(['jpg', 'jpeg', 'png', 'webp', 'heic', 'heif']);

export interface ProcessedImage {
  full: Buffer;
  thumb: Buffer;
  width: number;
  height: number;
  ext: 'jpg' | 'webp';
}

function isHeic(mime: string, fileName: string): boolean {
  return (
    mime === 'image/heic' ||
    mime === 'image/heif' ||
    /\.hei[cf]$/i.test(fileName)
  );
}

export async function processImage(
  input: Buffer,
  mime: string,
  fileName: string,
): Promise<ProcessedImage> {
  let working = input;

  // HEIC -> JPEG via heic-convert (sharp ne lit pas toujours le HEIC).
  if (isHeic(mime, fileName)) {
    const heicConvert = (await import('heic-convert')).default;
    const out = await heicConvert({
      buffer: working as unknown as ArrayBufferLike,
      format: 'JPEG',
      quality: 0.9,
    });
    working = Buffer.from(out);
  }

  const base = sharp(working, { failOn: 'none' }).rotate(); // applique l'orientation puis oublie l'EXIF

  const meta = await base.metadata();

  // Image « grand format » (bornée), sans métadonnées, en JPEG progressif.
  const fullPipeline = sharp(working, { failOn: 'none' })
    .rotate()
    .resize({
      width: MAX_FULL_DIMENSION,
      height: MAX_FULL_DIMENSION,
      fit: 'inside',
      withoutEnlargement: true,
    })
    .jpeg({ quality: 82, progressive: true, mozjpeg: true });

  const full = await fullPipeline.toBuffer();
  const fullMeta = await sharp(full).metadata();

  // Vignette carrée.
  const thumb = await sharp(working, { failOn: 'none' })
    .rotate()
    .resize({ width: THUMB_DIMENSION, height: THUMB_DIMENSION, fit: 'cover', position: 'centre' })
    .jpeg({ quality: 72, progressive: true, mozjpeg: true })
    .toBuffer();

  return {
    full,
    thumb,
    width: fullMeta.width ?? meta.width ?? 0,
    height: fullMeta.height ?? meta.height ?? 0,
    ext: 'jpg',
  };
}
