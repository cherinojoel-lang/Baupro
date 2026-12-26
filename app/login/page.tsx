'use client'

import { useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ text: string; type: 'error' | 'success' } | null>(null)

  const supabase = createClient()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setMessage(null)

    if (mode === 'login') {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) {
        setMessage({ text: 'E-Mail oder Passwort falsch.', type: 'error' })
      } else {
        window.location.href = '/dashboard'
      }
    } else {
      const { data, error } = await supabase.auth.signUp({ email, password })
      if (error) {
        setMessage({ text: error.message, type: 'error' })
      } else if (data.session) {
        window.location.href = '/onboarding'
      } else {
        setMessage({ text: 'Bestätigungs-E-Mail gesendet. Bitte prüfe dein Postfach.', type: 'success' })
      }
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 auth-bg">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <Link href="/" className="block text-center text-2xl font-black tracking-tight mb-10">
          Bau<span style={{ color: 'var(--accent)' }}>Pro</span>
        </Link>

        <div className="rounded-3xl p-8 card-md" style={{ background: 'var(--surface)', border: '1px solid var(--stroke)' }}>
          {/* Toggle */}
          <div className="flex rounded-xl p-1 mb-8" style={{ background: 'var(--surface2)' }}>
            {(['login', 'register'] as const).map((m) => (
              <button key={m} onClick={() => { setMode(m); setMessage(null) }}
                className="flex-1 py-2 rounded-lg text-sm font-semibold transition-all"
                style={{
                  background: mode === m ? 'var(--stroke)' : 'transparent',
                  color: mode === m ? 'var(--text)' : 'var(--text3)',
                }}>
                {m === 'login' ? 'Anmelden' : 'Registrieren'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text2)' }}>E-Mail</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="du@beispiel.de"
                required
                className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all"
                style={{
                  background: 'var(--surface2)',
                  border: '1px solid var(--stroke)',
                  color: 'var(--text)',
                }}
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium" style={{ color: 'var(--text2)' }}>Passwort</label>
                {mode === 'login' && (
                  <Link href="/reset-password" className="text-xs hover:underline" style={{ color: 'var(--text3)' }}>Vergessen?</Link>
                )}
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                minLength={6}
                className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all"
                style={{
                  background: 'var(--surface2)',
                  border: '1px solid var(--stroke)',
                  color: 'var(--text)',
                }}
              />
            </div>

            {message && (
              <div className="px-4 py-3 rounded-xl text-sm"
                style={{
                  background: message.type === 'error' ? 'rgba(255,69,58,0.1)' : 'rgba(48,209,88,0.1)',
                  border: `1px solid ${message.type === 'error' ? 'rgba(255,69,58,0.3)' : 'rgba(48,209,88,0.3)'}`,
                  color: message.type === 'error' ? '#ff453a' : '#30d158',
                }}>
                {message.text}
              </div>
            )}

            <button type="submit" disabled={loading}
              className="w-full py-3.5 rounded-xl text-sm font-bold transition-all hover:scale-[1.02] disabled:opacity-50 disabled:scale-100 mt-2"
              style={{ background: 'var(--accent)', color: '#000' }}>
              {loading ? '…' : mode === 'login' ? 'Anmelden' : 'Account erstellen'}
            </button>
          </form>
        </div>

        <p className="text-center text-xs mt-6" style={{ color: 'var(--text3)' }}>
          <Link href="/" className="hover:underline">← Zurück zur Startseite</Link>
        </p>
      </div>
    </div>
  )
}
