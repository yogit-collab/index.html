import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const adminEmail = (process.env.ADMIN_EMAIL || 'direction@ecole-les-rosiers.ma').toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'Rosiers2026!';

  // ---- Compte admin (mot de passe à changer au premier login) ----
  const passwordHash = await bcrypt.hash(adminPassword, 12);
  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      passwordHash,
      name: 'Direction',
      role: 'ADMIN',
      status: 'APPROVED',
      mustChangePassword: true,
    },
  });
  console.log(`✓ Admin : ${adminEmail} (mot de passe à changer au 1er login)`);

  // ---- Réglage : formulaire de demande d'accès activé ----
  await prisma.setting.upsert({
    where: { key: 'accessRequestFormEnabled' },
    update: {},
    create: { key: 'accessRequestFormEnabled', value: 'true' },
  });

  // ---- Actualités de démonstration (seulement si aucune n'existe) ----
  // Idempotent : au redéploiement, on n'écrase JAMAIS le contenu de l'école.
  const articleCount = await prisma.article.count();
  const articles = articleCount > 0 ? [] : [
    {
      slug: 'rentree-scolaire-2026',
      title: 'Préparer la rentrée 2026 en toute sérénité',
      excerpt:
        'Les modalités pratiques de la rentrée, les fournitures et les premiers rendez-vous de l’année.',
      body: 'Texte à remplacer par l’école. Cet article présente les informations pratiques de la rentrée : dates, horaires, listes de fournitures et réunion de rentrée par niveau.',
    },
    {
      slug: 'semaine-des-langues',
      title: 'Retour sur notre semaine des langues',
      excerpt:
        'Une semaine dédiée à la découverte du français, de l’arabe et de l’anglais à travers le jeu.',
      body: 'Texte à remplacer par l’école. Pendant une semaine, les élèves ont exploré les trois langues de l’école à travers des ateliers, des chants et des lectures.',
    },
    {
      slug: 'atelier-jardinage',
      title: 'Un potager pédagogique dans la cour',
      excerpt: 'Les élèves de primaire ont lancé leur premier potager pédagogique.',
      body: 'Texte à remplacer par l’école. Le nouveau potager permet aux enfants d’observer le cycle des plantes et de développer le sens des responsabilités.',
    },
  ];
  for (const a of articles) {
    await prisma.article.upsert({
      where: { slug: a.slug },
      update: {},
      create: { ...a, published: true, publishedAt: new Date() },
    });
  }
  console.log(`✓ ${articles.length} actualités de démonstration`);

  // ---- Calendrier de démonstration (seulement si le calendrier est vide) ----
  const eventCount = await prisma.calendarEvent.count();
  const events = eventCount > 0 ? [] : [
    { title: 'Rentrée scolaire', type: 'EVENEMENT', startDate: new Date('2026-09-07') },
    { title: 'Réunion de rentrée — Maternelle', type: 'REUNION', startDate: new Date('2026-09-12') },
    { title: 'Réunion de rentrée — Primaire', type: 'REUNION', startDate: new Date('2026-09-13') },
    { title: 'Vacances d’automne', type: 'VACANCES', startDate: new Date('2026-10-19'), endDate: new Date('2026-10-30') },
    { title: 'Vacances d’hiver', type: 'VACANCES', startDate: new Date('2026-12-21'), endDate: new Date('2027-01-04') },
    { title: 'Réunion parents — bilan mi-année', type: 'REUNION', startDate: new Date('2027-01-24') },
    { title: 'Vacances de printemps', type: 'VACANCES', startDate: new Date('2027-03-22'), endDate: new Date('2027-04-05') },
    { title: 'Kermesse de fin d’année', type: 'EVENEMENT', startDate: new Date('2027-06-20') },
  ];
  for (const e of events) {
    await prisma.calendarEvent.create({ data: e });
  }
  console.log(`✓ ${events.length} événements de calendrier`);

  console.log('\nSeed terminé.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
