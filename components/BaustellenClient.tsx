'use client'

import { useState, useTransition, useMemo } from 'react'
import Link from 'next/link'
import { createSite, updateSite, deleteSite } from '@/app/dashboard/baustellen/actions'

type Customer = { id: string; type_raw: string; company_name: string; first_name: string; last_name: string }
type Site = {
  id: string; name: string; site_description: string; street: string; zip: string; city: string
  status_raw: string; notes: string; start_date: string | null; end_date: string | null
  customer_id: string | null; customers?: Customer | null
}

const STATUS = ['Anfrage', 'Aktiv', 'Abgeschlossen', 'Storniert']
const STATUS_COLOR: Record<string, string> = {
  Anfrage: '#ff9f0a', Aktiv: '#C8FF00', Abgeschlossen: '#30d158', Storniert: '#606060',
}

function customerName(c: Customer) {
  if (c.type_raw === 'Firma' && c.company_name) return c.company_name
  return [c.first_name, c.last_name].filter(Boolean).join(' ') || 'Unbenannt'
}

function Field({ label, value, onChange, type = 'text', placeholder = '' }: {
  label: string; value: string; onChange: (v: string) => void; type?: string; placeholder?: string
}) {
  return (
    <div>
      <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text2)' }}>{label}</label>
      {type === 'textarea'
        ? <textarea value={value} onChange={e => onChange(e.target.value)} rows={3} placeholder={placeholder}
            className="w-full px-3 py-2.5 rounded-xl text-sm outline-none resize-none"
            style={{ background: 'var(--surface2)', border: '1px solid var(--stroke)', color: 'var(--text)' }} />
        : <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
            className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
            style={{ background: 'var(--surface2)', border: '1px solid var(--stroke)', color: 'var(--text)' }} />
      }
    </div>
  )
}

type FormState = { name: string; site_description: string; street: string; zip: string; city: string; status_raw: string; notes: string; start_date: string; end_date: string; customer_id: string }
const emptyForm: FormState = { name: '', site_description: '', street: '', zip: '', city: '', status_raw: 'Anfrage', notes: '', start_date: '', end_date: '', customer_id: '' }

function SiteModal({ site, customers, onClose }: { site: Site | null; customers: Customer[]; onClose: () => void }) {
  const isNew = !site
  const [form, setForm] = useState<FormState>(site ? {
    name: site.name, site_description: site.site_description, street: site.street,
    zip: site.zip, city: site.city, status_raw: site.status_raw, notes: site.notes,
    start_date: site.start_date?.split('T')[0] ?? '', end_date: site.end_date?.split('T')[0] ?? '',
    customer_id: site.customer_id ?? '',
  } : { ...emptyForm })
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState('')
  const set = (k: keyof FormState) => (v: string) => setForm(f => ({ ...f, [k]: v }))

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault(); setError('')
    startTransition(async () => {
      try {
        if (isNew) await createSite(form as any)
        else await updateSite(site!.id, form as any)
        onClose()
      } catch (err: any) { setError(err.message) }
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="w-full max-w-lg rounded-3xl overflow-hidden flex flex-col max-h-[90vh]"
        style={{ background: 'var(--surface)', border: '1px solid var(--stroke)' }}>
        <div className="flex items-center justify-between px-6 py-5 border-b flex-shrink-0" style={{ borderColor: 'var(--stroke)' }}>
          <h2 className="font-bold text-lg">{isNew ? 'Neue Baustelle' : 'Baustelle bearbeiten'}</h2>
          <button onClick={onClose} className="w-8 h-8 rounded-full flex items-center justify-center text-lg"
            style={{ background: 'var(--surface2)', color: 'var(--text2)' }}>×</button>
        </div>
        <form onSubmit={handleSubmit} className="overflow-y-auto flex-1">
          <div className="px-6 py-5 flex flex-col gap-4">
            <Field label="Name" value={form.name} onChange={set('name')} placeholder="Renovierung Muster EG" />

            {/* Status */}
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text2)' }}>Status</label>
              <div className="flex gap-2 flex-wrap">
                {STATUS.map(s => (
                  <button key={s} type="button" onClick={() => set('status_raw')(s)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
                    style={{
                      background: form.status_raw === s ? STATUS_COLOR[s] + '22' : 'var(--surface2)',
                      border: `1px solid ${form.status_raw === s ? STATUS_COLOR[s] : 'var(--stroke)'}`,
                      color: form.status_raw === s ? STATUS_COLOR[s] : 'var(--text3)',
                    }}>{s}</button>
                ))}
              </div>
            </div>

            {/* Kunde */}
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text2)' }}>Kunde (optional)</label>
              <select value={form.customer_id} onChange={e => set('customer_id')(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                style={{ background: 'var(--surface2)', border: '1px solid var(--stroke)', color: 'var(--text)' }}>
                <option value="">— Kein Kunde —</option>
                {customers.map(c => <option key={c.id} value={c.id}>{customerName(c)}</option>)}
              </select>
            </div>

            <Field label="Beschreibung" value={form.site_description} onChange={set('site_description')} type="textarea" placeholder="Kurze Beschreibung der Baustelle..." />

            <div className="border-t pt-4" style={{ borderColor: 'var(--stroke)' }}>
              <p className="text-xs font-semibold mb-3" style={{ color: 'var(--text3)' }}>ADRESSE</p>
              <div className="flex flex-col gap-3">
                <Field label="Straße & Nr." value={form.street} onChange={set('street')} placeholder="Musterstraße 1" />
                <div className="grid grid-cols-3 gap-3">
                  <Field label="PLZ" value={form.zip} onChange={set('zip')} placeholder="80331" />
                  <div className="col-span-2"><Field label="Stadt" value={form.city} onChange={set('city')} placeholder="München" /></div>
                </div>
              </div>
            </div>

            <div className="border-t pt-4" style={{ borderColor: 'var(--stroke)' }}>
              <p className="text-xs font-semibold mb-3" style={{ color: 'var(--text3)' }}>ZEITRAUM</p>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Start" value={form.start_date} onChange={set('start_date')} type="date" />
                <Field label="Ende" value={form.end_date} onChange={set('end_date')} type="date" />
              </div>
            </div>

            <Field label="Notizen" value={form.notes} onChange={set('notes')} type="textarea" placeholder="Interne Anmerkungen..." />

            {error && <div className="px-4 py-3 rounded-xl text-sm"
              style={{ background: 'rgba(255,69,58,0.1)', border: '1px solid rgba(255,69,58,0.3)', color: '#ff453a' }}>{error}</div>}
          </div>
          <div className="px-6 pb-6 flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 py-3 rounded-xl text-sm font-semibold"
              style={{ background: 'var(--surface2)', color: 'var(--text2)' }}>Abbrechen</button>
            <button type="submit" disabled={isPending} className="flex-1 py-3 rounded-xl text-sm font-bold disabled:opacity-50"
              style={{ background: 'var(--accent)', color: '#000' }}>
              {isPending ? '…' : isNew ? 'Erstellen' : 'Speichern'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function DeleteModal({ site, onClose }: { site: Site; onClose: () => void }) {
  const [isPending, startTransition] = useTransition()
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="w-full max-w-sm rounded-2xl p-5 flex flex-col gap-4 mx-4"
        style={{ background: 'var(--surface)', border: '1px solid var(--stroke)' }}>
        <h2 className="font-bold text-lg">Baustelle löschen?</h2>
        <p className="text-sm" style={{ color: 'var(--text2)' }}><strong>{site.name}</strong> wird dauerhaft gelöscht.</p>
        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 py-3 rounded-xl text-sm font-semibold"
            style={{ background: 'var(--surface2)', color: 'var(--text2)' }}>Abbrechen</button>
          <button onClick={() => startTransition(async () => { await deleteSite(site.id); onClose() })}
            disabled={isPending} className="flex-1 py-3 rounded-xl text-sm font-bold disabled:opacity-50"
            style={{ background: '#ff453a', color: '#fff' }}>{isPending ? '…' : 'Löschen'}</button>
        </div>
      </div>
    </div>
  )
}

export default function BaustellenClient({ initialSites, customers }: { initialSites: Site[]; customers: Customer[] }) {
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('Alle')
  const [modalOpen, setModalOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<Site | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Site | null>(null)
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const filtered = useMemo(() => {
    return initialSites.filter(s => {
      const matchSearch = !search || s.name.toLowerCase().includes(search.toLowerCase()) || s.city.toLowerCase().includes(search.toLowerCase())
      const matchStatus = filterStatus === 'Alle' || s.status_raw === filterStatus
      return matchSearch && matchStatus
    })
  }, [initialSites, search, filterStatus])

  const fmtDate = (d: string | null) => d ? new Date(d).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' }) : null

  return (
    <>
      <div className="mb-6 flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-black tracking-tighter">Baustellen</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text3)' }}>
            {initialSites.length} gesamt · {initialSites.filter(s => s.status_raw === 'Aktiv').length} aktiv
          </p>
        </div>
        <button onClick={() => { setEditTarget(null); setModalOpen(true) }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold hover:scale-[1.03] transition-all"
          style={{ background: 'var(--accent)', color: '#000' }}>
          <span className="text-lg leading-none">+</span> Neue Baustelle
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {STATUS.map(s => (
          <div key={s} className="rounded-2xl p-5" style={{ background: 'var(--surface)', border: '1px solid var(--stroke)' }}>
            <p className="text-2xl font-black" style={{ color: STATUS_COLOR[s] }}>{initialSites.filter(x => x.status_raw === s).length}</p>
            <p className="text-xs mt-1" style={{ color: 'var(--text3)' }}>{s}</p>
          </div>
        ))}
      </div>

      {/* Search + Filter */}
      <div className="flex gap-3 mb-4">
        <div className="relative flex-1">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm" style={{ color: 'var(--text3)' }}>🔍</span>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Suche nach Name, Stadt…"
            className="w-full pl-10 pr-4 py-3 rounded-xl text-sm outline-none"
            style={{ background: 'var(--surface)', border: '1px solid var(--stroke)', color: 'var(--text)' }} />
        </div>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
          className="px-3 py-3 rounded-xl text-sm outline-none"
          style={{ background: 'var(--surface)', border: '1px solid var(--stroke)', color: 'var(--text)' }}>
          <option>Alle</option>
          {STATUS.map(s => <option key={s}>{s}</option>)}
        </select>
      </div>

      {/* List */}
      <div className="rounded-2xl overflow-hidden" style={{ background: 'var(--surface)', border: '1px solid var(--stroke)' }}>
        <div className="px-5 py-4 border-b" style={{ borderColor: 'var(--stroke)' }}>
          <h2 className="font-bold">Alle Baustellen</h2>
        </div>
        {filtered.length === 0 && <p className="px-5 py-12 text-center text-sm" style={{ color: 'var(--text3)' }}>Keine Baustellen gefunden</p>}
        {filtered.map(site => {
          const color = STATUS_COLOR[site.status_raw] ?? '#606060'
          const isExpanded = expandedId === site.id
          const cust = site.customers
          return (
            <div key={site.id} className="border-b last:border-0" style={{ borderColor: 'var(--stroke)' }}>
              <div className="flex items-center gap-4 px-5 py-4 cursor-pointer hover:bg-white/[0.02] transition-colors"
                onClick={() => setExpandedId(isExpanded ? null : site.id)}>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: color + '18', border: `1px solid ${color}33` }}>
                  <span>🏗</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate">{site.name}</p>
                  <p className="text-xs truncate" style={{ color: 'var(--text3)' }}>
                    {[site.street && `${site.street},`, site.zip, site.city].filter(Boolean).join(' ')}
                    {cust && ` · ${customerName(cust)}`}
                  </p>
                </div>
                <span className="text-xs px-2 py-1 rounded-lg flex-shrink-0 mr-2"
                  style={{ background: color + '18', color }}>{site.status_raw}</span>
                <span className="text-xs" style={{ color: 'var(--text3)', transform: isExpanded ? 'rotate(180deg)' : 'none', display: 'inline-block', transition: 'transform 0.2s' }}>▼</span>
              </div>
              {isExpanded && (
                <div className="px-5 pb-4 pt-1" style={{ borderTop: '1px solid var(--stroke)' }}>
                  <div className="grid sm:grid-cols-2 gap-x-8 gap-y-2 mb-4">
                    {site.site_description && <div className="sm:col-span-2"><p className="text-xs" style={{ color: 'var(--text3)' }}>Beschreibung</p><p className="text-sm">{site.site_description}</p></div>}
                    {site.start_date && <div><p className="text-xs" style={{ color: 'var(--text3)' }}>Start</p><p className="text-sm">{fmtDate(site.start_date)}</p></div>}
                    {site.end_date && <div><p className="text-xs" style={{ color: 'var(--text3)' }}>Ende</p><p className="text-sm">{fmtDate(site.end_date)}</p></div>}
                    {site.notes && <div className="sm:col-span-2"><p className="text-xs" style={{ color: 'var(--text3)' }}>Notizen</p><p className="text-sm">{site.notes}</p></div>}
                  </div>
                  <div className="flex gap-2">
                    <Link href={`/dashboard/baustellen/${site.id}`}
                      className="px-4 py-2 rounded-xl text-xs font-semibold"
                      style={{ background: 'rgba(200,255,0,0.12)', color: 'var(--accent)' }}>Detail</Link>
                    <button onClick={() => { setEditTarget(site); setModalOpen(true) }}
                      className="px-4 py-2 rounded-xl text-xs font-semibold"
                      style={{ background: 'var(--surface2)', color: 'var(--text)' }}>Bearbeiten</button>
                    <button onClick={() => setDeleteTarget(site)}
                      className="px-4 py-2 rounded-xl text-xs font-semibold"
                      style={{ background: 'rgba(255,69,58,0.1)', color: '#ff453a' }}>Löschen</button>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {modalOpen && <SiteModal site={editTarget} customers={customers} onClose={() => { setModalOpen(false); setEditTarget(null) }} />}
      {deleteTarget && <DeleteModal site={deleteTarget} onClose={() => setDeleteTarget(null)} />}
    </>
  )
}
