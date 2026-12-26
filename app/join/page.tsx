'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { joinWithCode } from '@/app/dashboard/team/actions'

export default function JoinPage() {
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    startTransition(async () => {
      try {
        await joinWithCode(code)
        router.push('/dashboard')
      } catch (err: any) {
        setError(err.message)
      }
    })
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 auth-bg"
      style={{ background: 'var(--background)' }}>
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-4"
            style={{ background: 'var(--accent)' }}>
            <span style={{ fontSize: 18, fontWeight: 900, color: '#000' }}>BP</span>
          </div>
          <h1 className="text-2xl font-black tracking-tight">Unternehmen beitreten</h1>
          <p className="text-sm mt-2" style={{ color: 'var(--text3)' }}>
            Gib den Einladungscode ein, den du erhalten hast
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input
            value={code}
            onChange={e => setCode(e.target.value)}
            placeholder="Einladungscode eingeben"
            required
            maxLength={20}
            className="px-4 py-3 rounded-xl text-center text-xl font-mono font-bold tracking-widest outline-none"
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--stroke2)',
              color: 'var(--accent)',
            }}
          />
          {error && <p className="text-sm text-center" style={{ color: 'var(--danger)' }}>{error}</p>}
          <button type="submit" disabled={isPending || !code}
            className="py-3 rounded-xl font-semibold text-sm transition-opacity disabled:opacity-50"
            style={{ background: 'var(--accent)', color: '#000' }}>
            {isPending ? 'Beitreten…' : 'Beitreten'}
          </button>
        </form>

        <p className="text-xs text-center mt-6" style={{ color: 'var(--text3)' }}>
          Du hast noch keinen Account?{' '}
          <a href="/login" style={{ color: 'var(--text2)' }}>Registrieren</a>
        </p>
      </div>
    </div>
  )
}
