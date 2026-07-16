import { prisma } from './prisma';
import { SETTINGS_KEYS } from './constants';

export async function getSetting(key: string, fallback = ''): Promise<string> {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? fallback;
}

export async function setSetting(key: string, value: string): Promise<void> {
  await prisma.setting.upsert({
    where: { key },
    update: { value },
    create: { key, value },
  });
}

export async function isAccessRequestFormEnabled(): Promise<boolean> {
  const v = await getSetting(SETTINGS_KEYS.ACCESS_REQUEST_FORM_ENABLED, 'true');
  return v !== 'false';
}
