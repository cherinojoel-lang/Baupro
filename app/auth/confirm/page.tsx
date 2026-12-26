'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function ConfirmPage() {
  const [newPassword, setNewPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    const supabase = createClient()
    const { error } = await supabase.auth.updateUser({ password: newPassword })
    if (!error) {
      setDone(true)
      setTimeout(() => router.push('/dashboard'), 2000)
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6" style={{ background: 'var(--background)' }}>
      <div className="w-full max-w-sm">
        <div className="text-center text-2xl font-black tracking-tight mb-10">
          Bau<span style={{ color: 'var(--accent)' }}>Pro</span>
        </div>
        <div className="rounded-3xl p-8" style={{ background: 'var(--surface)', border: '1px solid var(--stroke)' }}>
          {done ? (
            <div className="text-center">
              <div className="text-4xl mb-4">✅</div>
              <h2 className="text-lg font-bold mb-2">Passwort geändert</h2>
              <p className="text-sm" style={{ color: 'var(--text2)' }}>Du wirst weitergeleitet…</p>
            </div>
          ) : (
            <>
              <h1 className="text-xl font-black mb-6">Neues Passwort</h1>
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text2)' }}>Neues Passwort</label>
                  <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••" required minLength={6}
                    className="w-full px-4 py-3 rounded-xl text-sm"
                    style={{ background: 'var(--surface2)', border: '1px solid var(--stroke)', color: 'var(--text)' }} />
                </div>
                <button type="submit" disabled={loading}
                  className="w-full py-3.5 rounded-xl text-sm font-bold disabled:opacity-50 hover:scale-[1.02] transition-transform"
                  style={{ background: 'var(--accent)', color: '#000' }}>
                  {loading ? '…' : 'Passwort speichern'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
