'use client'

import { useState, useTransition } from 'react'
import { Copy, RefreshCw, Check } from 'lucide-react'
import { regenerateInviteCode } from '@/app/dashboard/team/actions'

export default function InviteCodeCard({ initialCode }: { initialCode: string | null }) {
  const [code, setCode] = useState(initialCode ?? '—')
  const [copied, setCopied] = useState(false)
  const [isPending, startTransition] = useTransition()

  function copy() {
    if (!code || code === '—') return
    navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function regen() {
    startTransition(async () => {
      const newCode = await regenerateInviteCode()
      setCode(newCode)
    })
  }

  return (
    <div className="rounded-2xl p-5" style={{ background: 'var(--surface)', border: '1px solid var(--stroke)' }}>
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="font-semibold text-sm">Einladungscode</h3>
          <p className="text-xs mt-0.5" style={{ color: 'var(--text3)' }}>
            Teile diesen Code mit Teammitgliedern — sie können ihn bei der Registrierung eingeben
          </p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <div className="flex-1 px-4 py-3 rounded-xl font-mono text-xl font-bold tracking-widest text-center select-all"
          style={{ background: 'var(--surface2)', border: '1px solid var(--stroke2)', color: 'var(--accent)', letterSpacing: '0.2em' }}>
          {code}
        </div>
        <button onClick={copy} className="p-3 rounded-xl transition-colors flex-shrink-0"
          style={{ background: copied ? 'rgba(200,255,0,0.1)' : 'var(--surface2)', border: '1px solid var(--stroke2)', color: copied ? 'var(--accent)' : 'var(--text2)' }}>
          {copied ? <Check size={16} /> : <Copy size={16} />}
        </button>
        <button onClick={regen} disabled={isPending} className="p-3 rounded-xl transition-colors flex-shrink-0"
          style={{ background: 'var(--surface2)', border: '1px solid var(--stroke2)', color: 'var(--text2)' }}>
          <RefreshCw size={16} className={isPending ? 'animate-spin' : ''} />
        </button>
      </div>
      <p className="text-xs mt-2" style={{ color: 'var(--text3)' }}>
        Code neu generieren macht den alten ungültig
      </p>
    </div>
  )
}
