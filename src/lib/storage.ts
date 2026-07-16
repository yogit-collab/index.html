import path from 'node:path';
import fs from 'node:fs/promises';

/**
 * Stockage des photos — deux cibles interchangeables :
 *
 *  • EN LIGNE (Vercel) : Vercel Blob, activé dès que BLOB_READ_WRITE_TOKEN existe.
 *  • EN LOCAL          : système de fichiers (dossier privé hors /public).
 *
 * La galerie PRIVÉE reste protégée dans les deux cas : la clé de stockage
 * (chemin local OU URL Blob aléatoire) n'est JAMAIS renvoyée au client.
 * `/api/media/[id]` lit le contenu côté serveur et le streame seulement après
 * vérification des 3 verrous. Le client ne voit que `/api/media/[id]`.
 */

function useBlob(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

function isRemoteKey(key: string): boolean {
  return key.startsWith('http://') || key.startsWith('https://');
}

// ---------------- Dossier privé local ----------------

export function getPrivateStorageDir(): string {
  const dir = process.env.PRIVATE_STORAGE_DIR || './storage/private';
  return path.resolve(process.cwd(), dir);
}

/** Résout une clé relative en chemin absolu SÛR (anti path-traversal). */
export function resolvePrivatePath(storageKey: string): string | null {
  const base = getPrivateStorageDir();
  const target = path.resolve(base, storageKey);
  if (target !== base && !target.startsWith(base + path.sep)) return null;
  return target;
}

export async function ensureDir(dir: string): Promise<void> {
  await fs.mkdir(dir, { recursive: true });
}

// ---------------- API de stockage privé ----------------

/**
 * Écrit un fichier privé et RENVOIE la clé à persister en base :
 *  - Blob   → l'URL retournée par Vercel (à stocker telle quelle).
 *  - Local  → la clé relative fournie.
 */
export async function writePrivateFile(storageKey: string, data: Buffer): Promise<string> {
  if (useBlob()) {
    const { put } = await import('@vercel/blob');
    // Accès "public" (seul mode stable) mais URL aléatoire jamais divulguée.
    const res = await put(`private/${storageKey}`, data, {
      access: 'public',
      addRandomSuffix: true,
      contentType: 'image/jpeg',
      token: process.env.BLOB_READ_WRITE_TOKEN,
    });
    return res.url;
  }
  const abs = resolvePrivatePath(storageKey);
  if (!abs) throw new Error('Chemin de stockage invalide');
  await ensureDir(path.dirname(abs));
  await fs.writeFile(abs, data);
  return storageKey;
}

export async function readPrivateFile(storedKey: string): Promise<Buffer | null> {
  if (isRemoteKey(storedKey)) {
    try {
      const res = await fetch(storedKey, { cache: 'no-store' });
      if (!res.ok) return null;
      return Buffer.from(await res.arrayBuffer());
    } catch {
      return null;
    }
  }
  const abs = resolvePrivatePath(storedKey);
  if (!abs) return null;
  try {
    return await fs.readFile(abs);
  } catch {
    return null;
  }
}

export async function deletePrivateFile(storedKey: string): Promise<void> {
  if (isRemoteKey(storedKey)) {
    try {
      const { del } = await import('@vercel/blob');
      await del(storedKey, { token: process.env.BLOB_READ_WRITE_TOKEN });
    } catch {
      // Déjà supprimé ou indisponible — on ignore.
    }
    return;
  }
  const abs = resolvePrivatePath(storedKey);
  if (!abs) return;
  try {
    await fs.unlink(abs);
  } catch {
    // Fichier déjà absent — on ignore.
  }
}

// ---------------- API de stockage PUBLIC (site vitrine) ----------------

/**
 * Écrit une image de la zone PUBLIQUE et renvoie sa source affichable :
 *  - Blob   → URL publique (stockée telle quelle, affichée par next/image).
 *  - Local  → nom de fichier dans /public/images/site.
 */
export async function writePublicSiteFile(fileName: string, data: Buffer): Promise<string> {
  if (useBlob()) {
    const { put } = await import('@vercel/blob');
    const res = await put(`site/${fileName}`, data, {
      access: 'public',
      addRandomSuffix: false,
      contentType: 'image/jpeg',
      token: process.env.BLOB_READ_WRITE_TOKEN,
    });
    return res.url; // URL complète
  }
  const dir = path.resolve(process.cwd(), 'public/images/site');
  await ensureDir(dir);
  await fs.writeFile(path.join(dir, fileName), data);
  return fileName; // nom simple
}

export async function deletePublicSiteFile(source: string): Promise<void> {
  if (isRemoteKey(source)) {
    try {
      const { del } = await import('@vercel/blob');
      await del(source, { token: process.env.BLOB_READ_WRITE_TOKEN });
    } catch {
      /* ignore */
    }
    return;
  }
  try {
    await fs.unlink(path.resolve(process.cwd(), 'public/images/site', source));
  } catch {
    /* ignore */
  }
}

/** Source affichable d'une image publique : URL Blob telle quelle, sinon chemin /public. */
export function siteMediaSrc(fileName: string): string {
  return isRemoteKey(fileName) ? fileName : `/images/site/${fileName}`;
}
