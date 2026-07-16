'use client';

import { signOut } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import { LogOut } from 'lucide-react';

export function LogoutButton() {
  const t = useTranslations('galerie.albums');
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: '/fr/galerie/connexion' })}
      className="inline-flex items-center gap-1.5 text-sm font-medium text-sage-700 hover:text-sage-900"
    >
      <LogOut className="size-4 rtl:rotate-180" />
      {t('logout')}
    </button>
  );
}
