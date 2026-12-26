'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const links = [
  { href: '/dashboard', label: 'Übersicht' },
  { href: '/dashboard/angebote', label: 'Angebote' },
  { href: '/dashboard/rechnungen', label: 'Rechnungen' },
  { href: '/dashboard/baustellen', label: 'Baustellen' },
  { href: '/dashboard/kunden', label: 'Kunden' },
  { href: '/dashboard/katalog', label: 'Katalog' },
  { href: '/dashboard/team', label: 'Team' },
  { href: '/dashboard/einstellungen', label: 'Einstellungen' },
]

export default function DashboardNav() {
  const path = usePathname()
  return (
    <div className="flex gap-1 mb-8 overflow-x-auto p-1 rounded-2xl w-fit max-w-full" style={{ background: 'var(--surface)' }}>
      {links.map((l) => {
        const active = path === l.href
        return (
          <Link key={l.href} href={l.href}
            className="px-4 py-2 rounded-xl text-sm font-semibold transition-all whitespace-nowrap"
            style={{
              background: active ? 'var(--surface2)' : 'transparent',
              color: active ? 'var(--text)' : 'var(--text3)',
              border: active ? '1px solid var(--stroke)' : '1px solid transparent',
            }}>
            {l.label}
          </Link>
        )
      })}
    </div>
  )
}
