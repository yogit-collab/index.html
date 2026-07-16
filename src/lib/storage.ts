import path from 'node:path';
import fs from 'node:fs/promises';

/**
 * Stockage PRIVÉ des photos — hors de /public, jamais servi directement.
 * Toute lecture passe par une clé relative validée pour éviter les
 * traversées de répertoire (path traversal).
 */
export function getPrivateStorageDir(): string {
  const dir = process.env.PRIVATE_STORAGE_DIR || './storage/private';
  return path.resolve(process.cwd(), dir);
}

/** Résout une clé relative en chemin absolu SÛR à l'intérieur du dossier privé. */
export function resolvePrivatePath(storageKey: string): string | null {
  const base = getPrivateStorageDir();
  const target = path.resolve(base, storageKey);
  // Empêche toute sortie du dossier de stockage.
  if (target !== base && !target.startsWith(base + path.sep)) return null;
  return target;
}

export async function ensureDir(dir: string): Promise<void> {
  await fs.mkdir(dir, { recursive: true });
}

export async function writePrivateFile(storageKey: string, data: Buffer): Promise<void> {
  const abs = resolvePrivatePath(storageKey);
  if (!abs) throw new Error('Chemin de stockage invalide');
  await ensureDir(path.dirname(abs));
  await fs.writeFile(abs, data);
}

export async function readPrivateFile(storageKey: string): Promise<Buffer | null> {
  const abs = resolvePrivatePath(storageKey);
  if (!abs) return null;
  try {
    return await fs.readFile(abs);
  } catch {
    return null;
  }
}

export async function deletePrivateFile(storageKey: string): Promise<void> {
  const abs = resolvePrivatePath(storageKey);
  if (!abs) return;
  try {
    await fs.unlink(abs);
  } catch {
    // Fichier déjà absent — on ignore.
  }
}
