'use server';

import { revalidatePath } from 'next/cache';
import bcrypt from 'bcryptjs';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { deletePrivateFile, deletePublicSiteFile } from '@/lib/storage';
import { Role, AccountStatus, AlbumStatus, AlbumAudience } from '@/lib/constants';
import { SETTINGS_KEYS } from '@/lib/constants';
import { setSetting } from '@/lib/settings';

/** Garde interne : toute action admin la traverse. */
async function assertAdmin() {
  const session = await getServerSession(authOptions);
  if (
    !session?.user ||
    session.user.role !== Role.ADMIN ||
    session.user.status !== AccountStatus.APPROVED
  ) {
    throw new Error('Non autorisé');
  }
  return session;
}

// ---------- VERROU 1 : comptes ----------

export async function setUserStatus(userId: string, status: string) {
  await assertAdmin();
  if (![AccountStatus.APPROVED, AccountStatus.SUSPENDED, AccountStatus.PENDING].includes(status as never)) {
    throw new Error('Statut invalide');
  }
  await prisma.user.update({ where: { id: userId }, data: { status } });
  revalidatePath('/admin/acces');
  revalidatePath('/admin');
}

export async function deleteUser(userId: string) {
  await assertAdmin();
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (user?.role === Role.ADMIN) throw new Error('Impossible de supprimer un admin');
  await prisma.user.delete({ where: { id: userId } });
  revalidatePath('/admin/acces');
}

/** Création d'un compte parent directement par l'admin (hors formulaire public). */
export async function createParentAccount(formData: FormData) {
  await assertAdmin();
  const email = String(formData.get('email') || '').toLowerCase().trim();
  const name = String(formData.get('name') || '').trim();
  const childName = String(formData.get('childName') || '').trim();
  const childClass = String(formData.get('childClass') || '').trim();
  const password = String(formData.get('password') || '');
  const approve = formData.get('approve') === 'on';

  if (!email || !name || password.length < 8) {
    return { ok: false, error: 'Champs manquants (mot de passe : 8 caractères min.).' };
  }
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return { ok: false, error: 'Un compte existe déjà avec cet e-mail.' };

  await prisma.user.create({
    data: {
      email,
      name,
      childName: childName || null,
      childClass: childClass || null,
      passwordHash: await bcrypt.hash(password, 12),
      role: Role.PARENT,
      // L'admin choisit d'approuver immédiatement ou de laisser en attente.
      status: approve ? AccountStatus.APPROVED : AccountStatus.PENDING,
    },
  });
  revalidatePath('/admin/acces');
  return { ok: true };
}

export async function toggleAccessRequestForm(enabled: boolean) {
  await assertAdmin();
  await setSetting(SETTINGS_KEYS.ACCESS_REQUEST_FORM_ENABLED, enabled ? 'true' : 'false');
  revalidatePath('/admin/acces');
}

// ---------- VERROU 2 : albums ----------

export async function createAlbum(formData: FormData) {
  const session = await assertAdmin();
  const title = String(formData.get('title') || '').trim();
  const description = String(formData.get('description') || '').trim();
  if (!title) return { ok: false, error: 'Titre requis.' };

  const album = await prisma.album.create({
    data: {
      title,
      description: description || null,
      status: AlbumStatus.DRAFT, // défaut : brouillon
      audience: AlbumAudience.CLASSES,
      authorId: session.user.id,
    },
  });
  revalidatePath('/admin/galerie');
  return { ok: true, albumId: album.id };
}

/** Définit l'audience : liste de classes OU liste nominative de parents. */
export async function setAlbumAudience(
  albumId: string,
  audience: string,
  classes: string[],
  userIds: string[],
) {
  await assertAdmin();
  await prisma.$transaction([
    prisma.albumClass.deleteMany({ where: { albumId } }),
    prisma.albumUser.deleteMany({ where: { albumId } }),
    prisma.album.update({ where: { id: albumId }, data: { audience } }),
  ]);
  if (audience === AlbumAudience.CLASSES && classes.length) {
    await prisma.albumClass.createMany({
      data: classes.map((className) => ({ albumId, className })),
    });
  }
  if (audience === AlbumAudience.NAMED && userIds.length) {
    await prisma.albumUser.createMany({
      data: userIds.map((userId) => ({ albumId, userId })),
    });
  }
  revalidatePath(`/admin/galerie/${albumId}`);
}

/** Publication VOLONTAIRE d'un album (le récap est montré côté UI avant appel). */
export async function publishAlbum(albumId: string) {
  await assertAdmin();
  const album = await prisma.album.findUnique({
    where: { id: albumId },
    include: { photos: true, classes: true, namedUsers: true },
  });
  if (!album) throw new Error('Album introuvable');
  if (album.photos.length === 0) return { ok: false, error: 'Ajoutez au moins une photo.' };
  const hasAudience =
    (album.audience === AlbumAudience.CLASSES && album.classes.length > 0) ||
    (album.audience === AlbumAudience.NAMED && album.namedUsers.length > 0);
  if (!hasAudience) return { ok: false, error: 'Définissez qui peut voir cet album avant de publier.' };

  await prisma.album.update({
    where: { id: albumId },
    data: { status: AlbumStatus.PUBLISHED, publishedAt: new Date() },
  });
  revalidatePath(`/admin/galerie/${albumId}`);
  revalidatePath('/admin/galerie');
  return { ok: true };
}

export async function unpublishAlbum(albumId: string) {
  await assertAdmin();
  await prisma.album.update({
    where: { id: albumId },
    data: { status: AlbumStatus.DRAFT },
  });
  revalidatePath(`/admin/galerie/${albumId}`);
  revalidatePath('/admin/galerie');
}

export async function deleteAlbum(albumId: string) {
  await assertAdmin();
  const photos = await prisma.photo.findMany({ where: { albumId } });
  for (const p of photos) {
    await deletePrivateFile(p.storageKey);
    await deletePrivateFile(p.thumbKey);
  }
  await prisma.album.delete({ where: { id: albumId } });
  revalidatePath('/admin/galerie');
}

// ---------- VERROU 3 : photos ----------

export async function setPhotoHidden(photoId: string, hidden: boolean) {
  await assertAdmin();
  const photo = await prisma.photo.update({
    where: { id: photoId },
    data: { hidden },
  });
  // Effet immédiat, y compris sessions ouvertes : la route media revérifie
  // le champ hidden à chaque requête (aucun cache).
  revalidatePath(`/admin/galerie/${photo.albumId}`);
}

export async function deletePhoto(photoId: string) {
  await assertAdmin();
  const photo = await prisma.photo.findUnique({ where: { id: photoId } });
  if (!photo) return;
  await deletePrivateFile(photo.storageKey);
  await deletePrivateFile(photo.thumbKey);
  await prisma.photo.delete({ where: { id: photoId } });
  revalidatePath(`/admin/galerie/${photo.albumId}`);
}

export async function movePhoto(photoId: string, targetAlbumId: string) {
  await assertAdmin();
  const photo = await prisma.photo.update({
    where: { id: photoId },
    data: { albumId: targetAlbumId },
  });
  revalidatePath(`/admin/galerie/${photo.albumId}`);
}

export async function updatePhotoCaption(photoId: string, caption: string) {
  await assertAdmin();
  const photo = await prisma.photo.update({
    where: { id: photoId },
    data: { caption: caption.trim() || null },
  });
  revalidatePath(`/admin/galerie/${photo.albumId}`);
}

// ---------- Actualités ----------

function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 80) || `article-${Date.now()}`;
}

export async function saveArticle(formData: FormData) {
  await assertAdmin();
  const id = String(formData.get('id') || '');
  const title = String(formData.get('title') || '').trim();
  const excerpt = String(formData.get('excerpt') || '').trim();
  const body = String(formData.get('body') || '').trim();
  const published = formData.get('published') === 'on';
  if (!title || !excerpt || !body) return { ok: false, error: 'Titre, résumé et contenu requis.' };

  if (id) {
    await prisma.article.update({
      where: { id },
      data: { title, excerpt, body, published, publishedAt: published ? new Date() : null },
    });
  } else {
    await prisma.article.create({
      data: {
        slug: slugify(title),
        title,
        excerpt,
        body,
        published,
        publishedAt: published ? new Date() : null,
      },
    });
  }
  revalidatePath('/admin/actualites');
  return { ok: true };
}

export async function deleteArticle(id: string) {
  await assertAdmin();
  await prisma.article.delete({ where: { id } });
  revalidatePath('/admin/actualites');
}

// ---------- Calendrier ----------

export async function createEvent(formData: FormData) {
  await assertAdmin();
  const title = String(formData.get('title') || '').trim();
  const type = String(formData.get('type') || 'EVENEMENT');
  const startDate = String(formData.get('startDate') || '');
  const endDate = String(formData.get('endDate') || '');
  const note = String(formData.get('note') || '').trim();
  if (!title || !startDate) return { ok: false, error: 'Titre et date de début requis.' };

  await prisma.calendarEvent.create({
    data: {
      title,
      type,
      startDate: new Date(startDate),
      endDate: endDate ? new Date(endDate) : null,
      note: note || null,
    },
  });
  revalidatePath('/admin/calendrier');
  return { ok: true };
}

export async function deleteEvent(id: string) {
  await assertAdmin();
  await prisma.calendarEvent.delete({ where: { id } });
  revalidatePath('/admin/calendrier');
}

// ---------- Pré-inscriptions ----------

export async function togglePreinscriptionHandled(id: string, handled: boolean) {
  await assertAdmin();
  await prisma.preinscription.update({ where: { id }, data: { handled } });
  revalidatePath('/admin/preinscriptions');
}

// ---------- Compte admin ----------

export async function changeOwnPassword(formData: FormData) {
  const session = await assertAdmin();
  const current = String(formData.get('current') || '');
  const next = String(formData.get('next') || '');
  if (next.length < 8) return { ok: false, error: 'Le nouveau mot de passe doit faire 8 caractères min.' };

  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user) return { ok: false, error: 'Compte introuvable.' };
  const ok = await bcrypt.compare(current, user.passwordHash);
  if (!ok) return { ok: false, error: 'Mot de passe actuel incorrect.' };

  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: await bcrypt.hash(next, 12), mustChangePassword: false },
  });
  return { ok: true };
}

// ---------- Site media (zone publique) ----------

export async function deleteSiteMedia(id: string) {
  await assertAdmin();
  const media = await prisma.siteMedia.findUnique({ where: { id } });
  if (media) await deletePublicSiteFile(media.fileName);
  await prisma.siteMedia.delete({ where: { id } });
  revalidatePath('/admin/medias/site');
}
