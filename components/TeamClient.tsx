'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Copy, Check, RefreshCw, Shield, UserMinus, ChevronDown } from 'lucide-react'
import { removeMember, regenerateInviteCode, changeRole } from '@/app/dashboard/team/actions'

type Member = { id: string; first_name: string | null; last_name: string | null; role: string; avatar_url: string | null }

function initials(m: Member) {
  return [m.first_name, m.last_name].map(s => s?.[0] ?? '').join('').toUpperCase() || '?'
}
function fullName(m: Member) {
  return [m.first_name, m.last_name].filter(Boolean).join(' ') || 'Unbenannt'
}
const roleLabel = (r: string) => r === 'admin' ? 'Admin' : 'Mitarbeiter'
const roleColor = (r: string) => r === 'admin' ? 'var(--accent)' : 'var(--info)'
const roleBg = (r: string) => r === 'admin' ? 'rgba(200,255,0,0.08)' : 'rgba(96,165,250,0.08)'

export default function TeamClient({ members: initial, currentUserId, currentUserRole, inviteCode: initialCode }: {
  members: Member[]
  currentUserId: string
  currentUserRole: string
  inviteCode: string
}) {
  const [members, setMembers] = useState(initial)
  const [code, setCode] = useState(initialCode)
  const [copied, setCopied] = useState(false)
  const [isPending, startTransition] = useTransition()
  const router = useRouter()
  const isAdmin = currentUserRole === 'admin'

  function copyCode() {
    navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function handleRegenCode() {
    startTransition(async () => {
      const newCode = await regenerateInviteCode()
      setCode(newCode)
    })
  }

  function handleRemove(id: string) {
    startTransition(async () => {
      await removeMember(id)
      setMembers(prev => prev.filter(m => m.id !== id))
      router.refresh()
    })
  }

  function handleRoleChange(id: string, newRole: string) {
    startTransition(async () => {
      await changeRole(id, newRole)
      setMembers(prev => prev.map(m => m.id === id ? { ...m, role: newRole } : m))
      router.refresh()
    })
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-black tracking-tight">Team</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text3)' }}>{members.length} Mitglieder</p>
      </div>

      {/* Invite code — nur Admins sehen das */}
      {isAdmin && (
        <div className="rounded-2xl p-5" style={{ background: 'var(--surface)', border: '1px solid var(--stroke)' }}>
          <p className="text-sm font-semibold mb-1">Einladungscode</p>
          <p className="text-xs mb-3" style={{ color: 'var(--text3)' }}>
            Teile diesen Code mit neuen Mitarbeitern — sie können ihn bei der Registrierung eingeben
          </p>
          <div className="flex gap-2">
            <div className="flex-1 px-4 py-2.5 rounded-xl font-mono text-sm font-bold tracking-wider"
              style={{ background: 'var(--surface2)', border: '1px solid var(--stroke2)', color: 'var(--accent)' }}>
              {code}
            </div>
            <button onClick={copyCode}
              className="px-3 py-2.5 rounded-xl transition-colors flex-shrink-0"
              style={{ background: copied ? 'rgba(200,255,0,0.1)' : 'var(--surface2)', border: '1px solid var(--stroke2)', color: copied ? 'var(--accent)' : 'var(--text2)' }}>
              {copied ? <Check size={16} /> : <Copy size={16} />}
            </button>
            <button onClick={handleRegenCode} disabled={isPending}
              className="px-3 py-2.5 rounded-xl flex-shrink-0"
              style={{ background: 'var(--surface2)', border: '1px solid var(--stroke2)', color: 'var(--text2)' }}>
              <RefreshCw size={16} className={isPending ? 'animate-spin' : ''} />
            </button>
          </div>
        </div>
      )}

      {/* Members */}
      <div className="rounded-2xl overflow-hidden" style={{ background: 'var(--surface)', border: '1px solid var(--stroke)' }}>
        <div className="px-5 py-4 border-b" style={{ borderColor: 'var(--stroke)' }}>
          <h2 className="font-semibold text-sm">Mitglieder</h2>
        </div>

        {members.map((m, i) => {
          const isMe = m.id === currentUserId
          return (
            <div key={m.id} className="flex items-center gap-4 px-5 py-4 border-b last:border-0"
              style={{ borderColor: 'var(--stroke)' }}>
              {/* Avatar */}
              <div className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0"
                style={{ background: roleBg(m.role), color: roleColor(m.role) }}>
                {initials(m)}
              </div>

              {/* Name + role */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold">{fullName(m)}</p>
                  {isMe && <span className="text-xs px-1.5 py-0.5 rounded" style={{ background: 'var(--surface3)', color: 'var(--text3)' }}>Du</span>}
                </div>
                <span className="text-xs px-2 py-0.5 rounded-md mt-0.5 inline-block"
                  style={{ background: roleBg(m.role), color: roleColor(m.role) }}>
                  {roleLabel(m.role)}
                </span>
              </div>

              {/* Admin actions */}
              {isAdmin && !isMe && (
                <div className="flex gap-2">
                  <select
                    value={m.role}
                    onChange={e => handleRoleChange(m.id, e.target.value)}
                    disabled={isPending}
                    className="px-2 py-1.5 rounded-lg text-xs outline-none"
                    style={{ background: 'var(--surface2)', border: '1px solid var(--stroke2)', color: 'var(--text2)' }}>
                    <option value="employee">Mitarbeiter</option>
                    <option value="admin">Admin</option>
                  </select>
                  <button
                    onClick={() => handleRemove(m.id)}
                    disabled={isPending}
                    className="p-2 rounded-lg transition-colors"
                    style={{ background: 'var(--danger-bg)', color: 'var(--danger)' }}>
                    <UserMinus size={14} />
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
