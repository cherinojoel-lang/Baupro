'use client'

import { useState, useTransition } from 'react'
import { Building2, Users } from 'lucide-react'
import { createCompany, joinWithCode } from './actions'

export default function OnboardingPage() {
  const [mode, setMode] = useState<'choose' | 'create' | 'join'>('choose')
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()

  function handle(fn: () => Promise<void>) {
    setError('')
    startTransition(async () => {
      try { await fn() } catch (e: any) { setError(e.message) }
    })
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 auth-bg"
      style={{ background: 'var(--background)' }}>
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-4"
            style={{ background: 'var(--accent)' }}>
            <span style={{ fontSize: 16, fontWeight: 900, color: '#000' }}>BP</span>
          </div>
          <h1 className="text-2xl font-black tracking-tight">Willkommen bei BauPro</h1>
          <p className="text-sm mt-2" style={{ color: 'var(--text3)' }}>
            {mode === 'choose' && 'Wie möchtest du starten?'}
            {mode === 'create' && 'Dein Unternehmen einrichten'}
            {mode === 'join' && 'Einem Unternehmen beitreten'}
          </p>
        </div>

        {mode === 'choose' && (
          <div className="flex flex-col gap-3">
            <button onClick={() => setMode('create')}
              className="flex items-center gap-4 p-5 rounded-2xl text-left transition-all hover:scale-[1.01]"
              style={{ background: 'var(--surface)', border: '1px solid var(--stroke)', boxShadow: 'var(--shadow-sm)' }}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: 'rgba(200,255,0,0.1)' }}>
                <Building2 size={20} style={{ color: 'var(--accent)' }} />
              </div>
              <div>
                <p className="font-semibold text-sm">Neues Unternehmen erstellen</p>
                <p className="text-xs mt-0.5" style={{ color: 'var(--text3)' }}>Du bist der Inhaber und kannst dein Team einladen</p>
              </div>
            </button>

            <button onClick={() => setMode('join')}
              className="flex items-center gap-4 p-5 rounded-2xl text-left transition-all hover:scale-[1.01]"
              style={{ background: 'var(--surface)', border: '1px solid var(--stroke)', boxShadow: 'var(--shadow-sm)' }}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: 'rgba(96,165,250,0.1)' }}>
                <Users size={20} style={{ color: 'var(--info)' }} />
              </div>
              <div>
                <p className="font-semibold text-sm">Mit Einladungscode beitreten</p>
                <p className="text-xs mt-0.5" style={{ color: 'var(--text3)' }}>Du hast einen Code von deinem Chef erhalten</p>
              </div>
            </button>
          </div>
        )}

        {mode === 'create' && (
          <form onSubmit={e => { e.preventDefault(); handle(() => createCompany(name)) }}
            className="flex flex-col gap-4">
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Firmenname"
              required
              autoFocus
              className="w-full px-4 py-3 rounded-xl text-sm outline-none"
              style={{ background: 'var(--surface)', border: '1px solid var(--stroke2)', color: 'var(--text)' }}
            />
            {error && <p className="text-sm" style={{ color: 'var(--danger)' }}>{error}</p>}
            <button type="submit" disabled={isPending || !name}
              className="py-3 rounded-xl font-semibold text-sm disabled:opacity-50"
              style={{ background: 'var(--accent)', color: '#000' }}>
              {isPending ? 'Erstellen…' : 'Unternehmen erstellen'}
            </button>
            <button type="button" onClick={() => { setMode('choose'); setError('') }}
              className="text-sm text-center" style={{ color: 'var(--text3)' }}>
              ← Zurück
            </button>
          </form>
        )}

        {mode === 'join' && (
          <form onSubmit={e => { e.preventDefault(); handle(() => joinWithCode(code)) }}
            className="flex flex-col gap-4">
            <input
              value={code}
              onChange={e => setCode(e.target.value)}
              placeholder="Einladungscode"
              required
              autoFocus
              className="w-full px-4 py-3 rounded-xl text-sm outline-none font-mono tracking-wider text-center"
              style={{ background: 'var(--surface)', border: '1px solid var(--stroke2)', color: 'var(--accent)' }}
            />
            {error && <p className="text-sm text-center" style={{ color: 'var(--danger)' }}>{error}</p>}
            <button type="submit" disabled={isPending || !code}
              className="py-3 rounded-xl font-semibold text-sm disabled:opacity-50"
              style={{ background: 'var(--accent)', color: '#000' }}>
              {isPending ? 'Beitreten…' : 'Beitreten'}
            </button>
            <button type="button" onClick={() => { setMode('choose'); setError('') }}
              className="text-sm text-center" style={{ color: 'var(--text3)' }}>
              ← Zurück
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
