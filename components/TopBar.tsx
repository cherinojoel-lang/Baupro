'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const titles: Record<string, string> = {
  '/dashboard': 'Übersicht',
  '/dashboard/angebote': 'Angebote',
  '/dashboard/rechnungen': 'Rechnungen',
  '/dashboard/baustellen': 'Baustellen',
  '/dashboard/kunden': 'Kunden',
  '/dashboard/katalog': 'Produktkatalog',
  '/dashboard/team': 'Team',
  '/dashboard/einstellungen': 'Einstellungen',
}

export default function TopBar({ companyName, userEmail, signOut }: {
  companyName?: string; userEmail: string; signOut: () => Promise<void>
}) {
  const path = usePathname()
  const title = titles[path] ?? titles[path.split('/').slice(0, 3).join('/')] ?? 'Dashboard'
  const initials = userEmail?.slice(0, 2).toUpperCase() ?? '??'

  return (
    <header className="h-12 md:h-14 flex items-center justify-between px-4 md:px-6 flex-shrink-0"
      style={{ background: 'var(--surface)', borderBottom: '1px solid var(--stroke)' }}>
      <h1 className="text-sm font-semibold tracking-tight truncate" style={{ color: 'var(--text)' }}>{title}</h1>
      <div className="flex items-center gap-2 flex-shrink-0">
        <span className="text-xs hidden lg:block" style={{ color: 'var(--text3)' }}>{userEmail}</span>
        <form action={signOut}>
          <button type="submit"
            className="text-xs px-2.5 py-1.5 rounded-lg font-medium hidden sm:block"
            style={{ background: 'var(--surface2)', border: '1px solid var(--stroke2)', color: 'var(--text2)' }}>
            Abmelden
          </button>
        </form>
        <Link href="/dashboard/profil"
          className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 transition-opacity hover:opacity-80"
          style={{ background: 'var(--surface3)', color: 'var(--accent)', border: '1px solid var(--stroke2)' }}>
          {initials}
        </Link>
      </div>
    </header>
  )
}
