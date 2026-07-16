'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { signOut } from 'next-auth/react';
import {
  LayoutDashboard,
  UserCheck,
  Images,
  ImageUp,
  Newspaper,
  CalendarDays,
  ClipboardList,
  KeyRound,
  LogOut,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const items = [
  { href: '/fr/admin', label: 'Tableau de bord', icon: LayoutDashboard, exact: true },
  { href: '/fr/admin/acces', label: 'Demandes d’accès', icon: UserCheck },
  { href: '/fr/admin/galerie', label: 'Galerie privée', icon: Images },
  { href: '/fr/admin/medias/site', label: 'Images du site', icon: ImageUp },
  { href: '/fr/admin/actualites', label: 'Actualités', icon: Newspaper },
  { href: '/fr/admin/calendrier', label: 'Calendrier', icon: CalendarDays },
  { href: '/fr/admin/preinscriptions', label: 'Pré-inscriptions', icon: ClipboardList },
  { href: '/fr/admin/compte', label: 'Mon compte', icon: KeyRound },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav className="flex flex-col gap-1">
      {items.map((item) => {
        const Icon = item.icon;
        const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
              active
                ? 'bg-sage-800 text-cream-50'
                : 'text-cream-100/70 hover:bg-white/10 hover:text-cream-50',
            )}
          >
            <Icon className="size-4.5 shrink-0" />
            {item.label}
          </Link>
        );
      })}
      <button
        type="button"
        onClick={() => signOut({ callbackUrl: '/fr/galerie/connexion' })}
        className="mt-4 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-cream-100/70 transition-colors hover:bg-white/10 hover:text-cream-50"
      >
        <LogOut className="size-4.5 shrink-0" />
        Se déconnecter
      </button>
    </nav>
  );
}
