'use client'

import { useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function ResetPasswordPage() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    const supabase = createClient()
    await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/confirm`,
    })
    setSent(true)
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6" style={{ background: 'var(--background)' }}>
      <div className="w-full max-w-sm">
        <Link href="/" className="block text-center text-2xl font-black tracking-tight mb-10">
          Bau<span style={{ color: 'var(--accent)' }}>Pro</span>
        </Link>

        <div className="rounded-3xl p-8" style={{ background: 'var(--surface)', border: '1px solid var(--stroke)' }}>
          {sent ? (
            <div className="text-center">
              <div className="text-4xl mb-4">📬</div>
              <h2 className="text-lg font-bold mb-2">E-Mail gesendet</h2>
              <p className="text-sm" style={{ color: 'var(--text2)' }}>
                Prüfe dein Postfach und klicke auf den Link zum Zurücksetzen des Passworts.
              </p>
            </div>
          ) : (
            <>
              <h1 className="text-xl font-black mb-2">Passwort vergessen</h1>
              <p className="text-sm mb-6" style={{ color: 'var(--text2)' }}>
                Gib deine E-Mail ein – wir schicken dir einen Reset-Link.
              </p>
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text2)' }}>E-Mail</label>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                    placeholder="du@beispiel.de" required
                    className="w-full px-4 py-3 rounded-xl text-sm"
                    style={{ background: 'var(--surface2)', border: '1px solid var(--stroke)', color: 'var(--text)' }} />
                </div>
                <button type="submit" disabled={loading}
                  className="w-full py-3.5 rounded-xl text-sm font-bold disabled:opacity-50 hover:scale-[1.02] transition-transform"
                  style={{ background: 'var(--accent)', color: '#000' }}>
                  {loading ? '…' : 'Reset-Link senden'}
                </button>
              </form>
            </>
          )}
        </div>

        <p className="text-center text-xs mt-6">
          <Link href="/login" className="hover:underline" style={{ color: 'var(--text3)' }}>← Zurück zum Login</Link>
        </p>
      </div>
    </div>
  )
}
