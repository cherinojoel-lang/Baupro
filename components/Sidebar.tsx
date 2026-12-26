'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard, FileText, Receipt, HardHat,
  Users, Package, UserCheck, Settings
} from 'lucide-react'

const links = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Übersicht', exact: true },
  { href: '/dashboard/angebote', icon: FileText, label: 'Angebote' },
  { href: '/dashboard/rechnungen', icon: Receipt, label: 'Rechnungen' },
  { href: '/dashboard/baustellen', icon: HardHat, label: 'Baustellen' },
  { href: '/dashboard/kunden', icon: Users, label: 'Kunden' },
  { href: '/dashboard/katalog', icon: Package, label: 'Katalog' },
  { href: '/dashboard/team', icon: UserCheck, label: 'Team' },
  { href: '/dashboard/einstellungen', icon: Settings, label: 'Einstellungen' },
]


export default function Sidebar({ companyName }: { companyName?: string }) {
  const path = usePathname()

  const isActive = (l: typeof links[0]) =>
    'exact' in l && l.exact ? path === l.href : path.startsWith(l.href)

  return (
    <>
      {/* Desktop: fixed left sidebar */}
      <aside className="hidden md:flex fixed left-0 top-0 h-screen w-[68px] flex-col items-center py-5 z-20"
        style={{ background: 'var(--surface)', borderRight: '1px solid var(--stroke)' }}>

        <Link href="/dashboard" className="w-9 h-9 rounded-xl flex items-center justify-center mb-6 flex-shrink-0"
          style={{ background: 'var(--accent)' }}>
          <span style={{ fontSize: 13, fontWeight: 900, color: '#000', letterSpacing: '-1px' }}>BP</span>
        </Link>

        <nav className="flex flex-col gap-1 flex-1 w-full px-2">
          {links.map((l) => {
            const active = isActive(l)
            const Icon = l.icon
            return (
              <Link key={l.href} href={l.href} title={l.label}
                className="relative w-full flex items-center justify-center h-10 rounded-xl transition-all group"
                style={{ background: active ? 'rgba(200,255,0,0.08)' : 'transparent' }}>
                {active && <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full" style={{ background: 'var(--accent)' }} />}
                <Icon size={18} strokeWidth={active ? 2.2 : 1.6}
                  style={{ color: active ? 'var(--accent)' : 'var(--text3)' }} />
                <span className="absolute left-full ml-3 px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity z-50"
                  style={{ background: 'var(--surface3)', color: 'var(--text)', border: '1px solid var(--stroke2)', boxShadow: '0 4px 12px rgba(0,0,0,0.4)' }}>
                  {l.label}
                </span>
              </Link>
            )
          })}
        </nav>

      </aside>

      {/* Mobile: bottom tab bar — show most used 5 */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-20 flex items-center justify-around px-2 pb-safe"
        style={{ background: 'var(--surface)', borderTop: '1px solid var(--stroke)', height: 60 }}>
        {[links[0], links[1], links[2], links[3], links[4]].map((l) => {
          const active = isActive(l)
          const Icon = l.icon
          return (
            <Link key={l.href} href={l.href}
              className="flex flex-col items-center justify-center gap-0.5 flex-1 h-full"
              style={{ color: active ? 'var(--accent)' : 'var(--text3)' }}>
              <Icon size={20} strokeWidth={active ? 2.2 : 1.6} />
              <span style={{ fontSize: 9, fontWeight: active ? 600 : 400 }}>{l.label}</span>
            </Link>
          )
        })}
        {/* More menu placeholder */}
        <Link href="/dashboard/einstellungen"
          className="flex flex-col items-center justify-center gap-0.5 flex-1 h-full"
          style={{ color: ['/dashboard/katalog','/dashboard/team','/dashboard/einstellungen','/dashboard/profil'].some(h => path.startsWith(h)) ? 'var(--accent)' : 'var(--text3)' }}>
          <Settings size={20} strokeWidth={1.6} />
          <span style={{ fontSize: 9 }}>Mehr</span>
        </Link>
      </nav>
    </>
  )
}
