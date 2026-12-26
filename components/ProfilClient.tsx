'use client'

import { useState, useTransition } from 'react'
import { updateProfile } from '@/app/dashboard/profil/actions'

export default function ProfilClient({ email, firstName, lastName, role }: {
  email: string; firstName: string; lastName: string; role: string
}) {
  const [first, setFirst] = useState(firstName)
  const [last, setLast] = useState(lastName)
  const [saved, setSaved] = useState(false)
  const [isPending, startTransition] = useTransition()

  function handleSave(e: React.FormEvent) {
    e.preventDefault()
    startTransition(async () => {
      await updateProfile(first, last)
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    })
  }

  const inputStyle = {
    background: 'var(--surface2)',
    border: '1px solid var(--stroke2)',
    color: 'var(--text)',
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-black tracking-tight">Mein Profil</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text3)' }}>
          {role === 'admin' ? 'Administrator' : role === 'employee' ? 'Mitarbeiter' : ''}
        </p>
      </div>

      <form onSubmit={handleSave} className="rounded-2xl p-6 flex flex-col gap-4"
        style={{ background: 'var(--surface)', border: '1px solid var(--stroke)' }}>
        <h2 className="font-semibold text-sm mb-1">Persönliche Daten</h2>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text2)' }}>Vorname</label>
            <input value={first} onChange={e => setFirst(e.target.value)}
              placeholder="Max" className="w-full px-3 py-2.5 rounded-xl text-sm outline-none" style={inputStyle} />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text2)' }}>Nachname</label>
            <input value={last} onChange={e => setLast(e.target.value)}
              placeholder="Mustermann" className="w-full px-3 py-2.5 rounded-xl text-sm outline-none" style={inputStyle} />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text2)' }}>E-Mail</label>
          <input value={email} disabled
            className="w-full px-3 py-2.5 rounded-xl text-sm outline-none opacity-50" style={inputStyle} />
        </div>

        <button type="submit" disabled={isPending}
          className="py-2.5 rounded-xl text-sm font-semibold disabled:opacity-50 mt-1"
          style={{ background: saved ? 'rgba(74,222,128,0.15)' : 'var(--accent)', color: saved ? 'var(--success)' : '#000' }}>
          {saved ? '✓ Gespeichert' : isPending ? 'Speichern…' : 'Speichern'}
        </button>
      </form>
    </div>
  )
}
