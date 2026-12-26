'use client'

import Link from 'next/link'
import { useState } from 'react'

interface NavbarProps {
  isLoggedIn: boolean
}

export default function Navbar({ isLoggedIn }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <nav className="fixed top-0 inset-x-0 z-50 border-b"
      style={{ borderColor: 'var(--stroke)', background: 'rgba(10,10,10,0.9)', backdropFilter: 'blur(20px)' }}>
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold tracking-tight">
          Bau<span style={{ color: 'var(--accent)' }}>Pro</span>
        </Link>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-8">
          <a href="/#features" className="text-sm transition-colors hover:text-white" style={{ color: 'var(--text2)' }}>Features</a>
          <a href="/#pricing" className="text-sm transition-colors hover:text-white" style={{ color: 'var(--text2)' }}>Preise</a>
          <a href="/#faq" className="text-sm transition-colors hover:text-white" style={{ color: 'var(--text2)' }}>FAQ</a>
          <a href="/#kontakt" className="text-sm transition-colors hover:text-white" style={{ color: 'var(--text2)' }}>Kontakt</a>
        </div>

        <div className="flex items-center gap-3">
          {isLoggedIn ? (
            <Link href="/dashboard" className="px-4 py-2 rounded-xl text-sm font-bold transition-all hover:scale-105"
              style={{ background: 'var(--accent)', color: '#000' }}>
              Dashboard →
            </Link>
          ) : (
            <>
              <Link href="/login" className="text-sm font-medium hidden md:block transition-colors hover:text-white" style={{ color: 'var(--text2)' }}>
                Anmelden
              </Link>
              <Link href="/login" className="px-4 py-2 rounded-xl text-sm font-bold transition-all hover:scale-105"
                style={{ background: 'var(--accent)', color: '#000' }}>
                Kostenlos starten
              </Link>
            </>
          )}

          {/* Mobile menu button */}
          <button className="md:hidden p-2 rounded-lg" style={{ color: 'var(--text2)' }}
            onClick={() => setMenuOpen(!menuOpen)}>
            <div className="w-5 flex flex-col gap-1">
              <span className="h-0.5 w-full transition-all" style={{ background: 'currentColor', transform: menuOpen ? 'translateY(6px) rotate(45deg)' : 'none' }} />
              <span className="h-0.5 w-full transition-all" style={{ background: 'currentColor', opacity: menuOpen ? 0 : 1 }} />
              <span className="h-0.5 w-full transition-all" style={{ background: 'currentColor', transform: menuOpen ? 'translateY(-6px) rotate(-45deg)' : 'none' }} />
            </div>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t px-6 py-4 flex flex-col gap-4" style={{ borderColor: 'var(--stroke)', background: 'var(--surface)' }}>
          <a href="/#features" className="text-sm py-2" style={{ color: 'var(--text2)' }} onClick={() => setMenuOpen(false)}>Features</a>
          <a href="/#pricing" className="text-sm py-2" style={{ color: 'var(--text2)' }} onClick={() => setMenuOpen(false)}>Preise</a>
          <a href="/#faq" className="text-sm py-2" style={{ color: 'var(--text2)' }} onClick={() => setMenuOpen(false)}>FAQ</a>
          <a href="/#kontakt" className="text-sm py-2" style={{ color: 'var(--text2)' }} onClick={() => setMenuOpen(false)}>Kontakt</a>
          {!isLoggedIn && (
            <Link href="/login" className="text-sm py-2" style={{ color: 'var(--text2)' }} onClick={() => setMenuOpen(false)}>Anmelden</Link>
          )}
        </div>
      )}
    </nav>
  )
}
