'use client'

import { useState, useTransition } from 'react'
import { createClient } from '@/lib/supabase/client'
import SitePhotosClient from './SitePhotosClient'

type Customer = { id: string; type_raw: string; company_name: string; first_name: string; last_name: string }
type Site = { id: string; name: string; site_description: string; street: string; zip: string; city: string; status_raw: string; notes: string; start_date: string | null; end_date: string | null; customers?: Customer | null }
type Room = { id: string; site_id: string; name: string; area: number; length: number; width: number; room_description: string; sort_order: number }
type Photo = { id: string; storage_path: string; type_raw: string; caption: string; taken_at: string }

const STATUS_COLOR: Record<string, string> = { Anfrage: '#ff9f0a', Aktiv: '#C8FF00', Abgeschlossen: '#30d158', Storniert: '#606060' }

function custName(c: Customer) {
  if (c.type_raw === 'Firma' && c.company_name) return c.company_name
  return [c.first_name, c.last_name].filter(Boolean).join(' ') || 'Unbekannt'
}

function RoomModal({ siteId, room, onClose, onSave }: { siteId: string; room: Room | null; onClose: () => void; onSave: (r: Room) => void }) {
  const isNew = !room
  const [form, setForm] = useState({ name: room?.name ?? '', area: String(room?.area ?? ''), length: String(room?.length ?? ''), width: String(room?.width ?? ''), room_description: room?.room_description ?? '' })
  const [isPending, startTransition] = useTransition()
  const supabase = createClient()

  const calcArea = () => {
    const l = parseFloat(form.length); const w = parseFloat(form.width)
    if (l > 0 && w > 0) setForm(f => ({ ...f, area: String(Math.round(l * w * 100) / 100) }))
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    startTransition(async () => {
      const payload = {
        site_id: siteId, name: form.name,
        area: parseFloat(form.area || '0'),
        length: parseFloat(form.length || '0'),
        width: parseFloat(form.width || '0'),
        room_description: form.room_description,
        sort_order: room?.sort_order ?? 0,
      }
      if (isNew) {
        const { data } = await supabase.from('rooms').insert(payload).select().single()
        if (data) onSave(data as Room)
      } else {
        await supabase.from('rooms').update(payload).eq('id', room!.id)
        onSave({ ...room!, ...payload })
      }
      onClose()
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="w-full max-w-md rounded-3xl p-6" style={{ background: 'var(--surface)', border: '1px solid var(--stroke)' }}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-bold text-lg">{isNew ? 'Neuer Raum' : 'Raum bearbeiten'}</h2>
          <button onClick={onClose} className="w-8 h-8 rounded-full flex items-center justify-center"
            style={{ background: 'var(--surface2)', color: 'var(--text2)' }}>×</button>
        </div>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text2)' }}>Name *</label>
            <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required placeholder="Wohnzimmer"
              className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
              style={{ background: 'var(--surface2)', border: '1px solid var(--stroke)', color: 'var(--text)' }} />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text2)' }}>Länge (m)</label>
              <input type="number" step="0.01" value={form.length} onChange={e => setForm(f => ({ ...f, length: e.target.value }))} onBlur={calcArea}
                className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                style={{ background: 'var(--surface2)', border: '1px solid var(--stroke)', color: 'var(--text)' }} />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text2)' }}>Breite (m)</label>
              <input type="number" step="0.01" value={form.width} onChange={e => setForm(f => ({ ...f, width: e.target.value }))} onBlur={calcArea}
                className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                style={{ background: 'var(--surface2)', border: '1px solid var(--stroke)', color: 'var(--text)' }} />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text2)' }}>Fläche (m²)</label>
              <input type="number" step="0.01" value={form.area} onChange={e => setForm(f => ({ ...f, area: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                style={{ background: 'var(--surface2)', border: '1px solid var(--stroke)', color: 'var(--text)' }} />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text2)' }}>Beschreibung</label>
            <textarea value={form.room_description} onChange={e => setForm(f => ({ ...f, room_description: e.target.value }))} rows={2}
              className="w-full px-3 py-2.5 rounded-xl text-sm outline-none resize-none"
              style={{ background: 'var(--surface2)', border: '1px solid var(--stroke)', color: 'var(--text)' }} />
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 py-3 rounded-xl text-sm font-semibold"
              style={{ background: 'var(--surface2)', color: 'var(--text2)' }}>Abbrechen</button>
            <button type="submit" disabled={isPending} className="flex-1 py-3 rounded-xl text-sm font-bold disabled:opacity-50"
              style={{ background: 'var(--accent)', color: '#000' }}>{isPending ? '…' : isNew ? 'Erstellen' : 'Speichern'}</button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function SiteDetailClient({ site, initialRooms, initialPhotos }: { site: Site; initialRooms: Room[]; initialPhotos: Photo[] }) {
  const [rooms, setRooms] = useState<Room[]>(initialRooms)
  const [roomModal, setRoomModal] = useState<Room | null | 'new'>('new' as any)
  const [modalOpen, setModalOpen] = useState(false)
  const [editRoom, setEditRoom] = useState<Room | null>(null)
  const supabase = createClient()

  const color = STATUS_COLOR[site.status_raw] ?? '#606060'
  const fmtDate = (d: string | null) => d ? new Date(d).toLocaleDateString('de-DE') : null
  const totalArea = rooms.reduce((s, r) => s + (r.area || 0), 0)

  async function deleteRoom(id: string) {
    await supabase.from('rooms').delete().eq('id', id)
    setRooms(r => r.filter(x => x.id !== id))
  }

  function handleSaveRoom(r: Room) {
    setRooms(prev => {
      const idx = prev.findIndex(x => x.id === r.id)
      if (idx >= 0) { const next = [...prev]; next[idx] = r; return next }
      return [r, ...prev]
    })
  }

  return (
    <>
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-3xl font-black tracking-tighter">{site.name}</h1>
              <span className="text-sm px-2.5 py-1 rounded-lg font-semibold"
                style={{ background: color + '22', color }}>{site.status_raw}</span>
            </div>
            {site.customers && <p className="text-sm" style={{ color: 'var(--text3)' }}>Kunde: {custName(site.customers)}</p>}
          </div>
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-4 mb-6">
        {[
          site.street && { label: 'Adresse', value: `${site.street}, ${site.zip} ${site.city}` },
          site.start_date && { label: 'Start', value: fmtDate(site.start_date) },
          site.end_date && { label: 'Ende', value: fmtDate(site.end_date) },
        ].filter(Boolean).map((info: any) => (
          <div key={info.label} className="rounded-2xl p-4" style={{ background: 'var(--surface)', border: '1px solid var(--stroke)' }}>
            <p className="text-xs mb-1" style={{ color: 'var(--text3)' }}>{info.label}</p>
            <p className="text-sm font-semibold">{info.value}</p>
          </div>
        ))}
      </div>

      {site.site_description && (
        <div className="rounded-2xl p-5 mb-6" style={{ background: 'var(--surface)', border: '1px solid var(--stroke)' }}>
          <p className="text-xs mb-2" style={{ color: 'var(--text3)' }}>BESCHREIBUNG</p>
          <p className="text-sm">{site.site_description}</p>
        </div>
      )}

      {/* Rooms */}
      <div className="rounded-2xl overflow-hidden mb-6" style={{ background: 'var(--surface)', border: '1px solid var(--stroke)' }}>
        <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: 'var(--stroke)' }}>
          <div>
            <h2 className="font-bold">Räume</h2>
            {rooms.length > 0 && <p className="text-xs mt-0.5" style={{ color: 'var(--text3)' }}>Gesamt: {totalArea.toFixed(1)} m²</p>}
          </div>
          <button onClick={() => { setEditRoom(null); setModalOpen(true) }}
            className="px-3 py-1.5 rounded-lg text-xs font-bold"
            style={{ background: 'var(--accent)', color: '#000' }}>+ Raum</button>
        </div>
        {rooms.length === 0
          ? <p className="px-5 py-10 text-center text-sm" style={{ color: 'var(--text3)' }}>Noch keine Räume</p>
          : rooms.map(room => (
              <div key={room.id} className="flex items-center gap-4 px-5 py-4 border-b last:border-0" style={{ borderColor: 'var(--stroke)' }}>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold">{room.name}</p>
                  {room.room_description && <p className="text-xs" style={{ color: 'var(--text3)' }}>{room.room_description}</p>}
                </div>
                <div className="text-right flex-shrink-0 mr-3">
                  {room.area > 0 && <p className="text-sm font-mono font-semibold" style={{ color: 'var(--accent)' }}>{room.area} m²</p>}
                  {room.length > 0 && room.width > 0 && <p className="text-xs" style={{ color: 'var(--text3)' }}>{room.length} × {room.width} m</p>}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => { setEditRoom(room); setModalOpen(true) }}
                    className="px-3 py-1.5 rounded-lg text-xs" style={{ background: 'var(--surface2)', color: 'var(--text2)' }}>Bearbeiten</button>
                  <button onClick={() => deleteRoom(room.id)}
                    className="px-3 py-1.5 rounded-lg text-xs" style={{ background: 'rgba(255,69,58,0.1)', color: '#ff453a' }}>✕</button>
                </div>
              </div>
            ))
        }
      </div>

      {/* Photos */}
      <SitePhotosClient siteId={site.id} initialPhotos={initialPhotos} />

      {modalOpen && (
        <RoomModal
          siteId={site.id}
          room={editRoom}
          onClose={() => { setModalOpen(false); setEditRoom(null) }}
          onSave={handleSaveRoom}
        />
      )}
    </>
  )
}
