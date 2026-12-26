'use client'

import { useState, useTransition, useMemo } from 'react'
import { createInvoice, updateInvoice, deleteInvoice } from '@/app/dashboard/rechnungen/actions'

type Customer = { id: string; type_raw: string; company_name: string; first_name: string; last_name: string }
type Site = { id: string; name: string }
type InvItem = { description: string; details: string; quantity: string; unit: string; unit_price: string; discount: string }
type Invoice = {
  id: string; number: string; title: string; status_raw: string; due_date: string; paid_at: string | null
  payment_method: string; notes: string; internal_notes: string; discount_percent: number; vat_rate: number
  customer_id: string | null; site_id: string | null; created_at: string; quote_number: string
  customers?: Customer | null; construction_sites?: Site | null
  invoice_items?: { quantity: number; unit_price: number; discount: number; unit: string; item_description: string; details: string }[]
}

const STATUS = ['Entwurf', 'Gesendet', 'Bezahlt', 'Storniert']
const STATUS_COLOR: Record<string, string> = {
  Entwurf: '#606060', Gesendet: '#3b9eff', Bezahlt: '#30d158', Storniert: '#ff453a', Überfällig: '#ff453a',
}
const UNITS = ['m²', 'm', 'Stk.', 'Std.', 'pauschal', 'L', 'kg', 'Tag']

function custName(c: Customer) {
  if (c.type_raw === 'Firma' && c.company_name) return c.company_name
  return [c.first_name, c.last_name].filter(Boolean).join(' ') || 'Unbenannt'
}
function fmt(n: number) { return new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(n) }
function calcGross(items: InvItem[], discountPercent = 0, vatRate = 0.19): number {
  const sub = items.reduce((s, i) => {
    const q = parseFloat(i.quantity || '0'); const p = parseFloat(i.unit_price || '0'); const d = parseFloat(i.discount || '0')
    return s + q * p * (1 - d / 100)
  }, 0)
  return sub * (1 - discountPercent / 100) * (1 + vatRate)
}

const emptyItem = (): InvItem => ({ description: '', details: '', quantity: '1', unit: 'Stk.', unit_price: '0', discount: '0' })

function ItemsEditor({ items, onChange }: { items: InvItem[]; onChange: (items: InvItem[]) => void }) {
  function update(i: number, k: keyof InvItem, v: string) {
    const next = [...items]; next[i] = { ...next[i], [k]: v }; onChange(next)
  }
  return (
    <div className="flex flex-col gap-2">
      {items.map((item, i) => (
        <div key={i} className="rounded-xl p-3 flex flex-col gap-2" style={{ background: 'var(--surface2)', border: '1px solid var(--stroke)' }}>
          <div className="flex gap-2">
            <input value={item.description} onChange={e => update(i, 'description', e.target.value)} placeholder="Beschreibung *"
              className="flex-1 px-3 py-2 rounded-lg text-sm outline-none"
              style={{ background: 'var(--background)', border: '1px solid var(--stroke)', color: 'var(--text)' }} />
            <button type="button" onClick={() => onChange(items.filter((_, idx) => idx !== i))} className="px-2 py-2 rounded-lg text-xs"
              style={{ background: 'rgba(255,69,58,0.1)', color: '#ff453a' }}>✕</button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <input value={item.quantity} onChange={e => update(i, 'quantity', e.target.value)} placeholder="Menge" type="number" min="0" step="0.01"
              className="px-3 py-2 rounded-lg text-sm outline-none"
              style={{ background: 'var(--background)', border: '1px solid var(--stroke)', color: 'var(--text)' }} />
            <select value={item.unit} onChange={e => update(i, 'unit', e.target.value)}
              className="px-2 py-2 rounded-lg text-sm outline-none"
              style={{ background: 'var(--background)', border: '1px solid var(--stroke)', color: 'var(--text)' }}>
              {UNITS.map(u => <option key={u}>{u}</option>)}
            </select>
            <input value={item.unit_price} onChange={e => update(i, 'unit_price', e.target.value)} placeholder="Preis" type="number" min="0" step="0.01"
              className="px-3 py-2 rounded-lg text-sm outline-none"
              style={{ background: 'var(--background)', border: '1px solid var(--stroke)', color: 'var(--text)' }} />
            <input value={item.discount} onChange={e => update(i, 'discount', e.target.value)} placeholder="Rabatt %" type="number" min="0" max="100"
              className="px-3 py-2 rounded-lg text-sm outline-none"
              style={{ background: 'var(--background)', border: '1px solid var(--stroke)', color: 'var(--text)' }} />
          </div>
          <div className="flex justify-between items-center">
            <input value={item.details} onChange={e => update(i, 'details', e.target.value)} placeholder="Details (optional)"
              className="flex-1 px-3 py-1.5 rounded-lg text-xs outline-none mr-2"
              style={{ background: 'var(--background)', border: '1px solid var(--stroke)', color: 'var(--text3)' }} />
            <span className="text-xs font-mono font-semibold" style={{ color: 'var(--accent)' }}>
              {fmt(parseFloat(item.quantity||'0') * parseFloat(item.unit_price||'0') * (1 - parseFloat(item.discount||'0')/100))}
            </span>
          </div>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...items, emptyItem()])}
        className="py-2.5 rounded-xl text-sm font-semibold border-dashed"
        style={{ border: '1px dashed var(--stroke)', color: 'var(--text3)' }}>
        + Position hinzufügen
      </button>
    </div>
  )
}

type FormState = { number: string; title: string; status_raw: string; due_date: string; payment_method: string; notes: string; internal_notes: string; discount_percent: string; vat_rate: string; customer_id: string; site_id: string; quote_number: string }

function InvoiceModal({ invoice, customers, sites, nextNumber, onClose }: {
  invoice: Invoice | null; customers: Customer[]; sites: Site[]; nextNumber: string; onClose: () => void
}) {
  const isNew = !invoice
  const toItems = (inv: Invoice): InvItem[] => (inv.invoice_items ?? []).map((it: any) => ({
    description: it.item_description ?? '', details: it.details ?? '',
    quantity: String(it.quantity ?? 1), unit: it.unit ?? 'Stk.',
    unit_price: String(it.unit_price ?? 0), discount: String(it.discount ?? 0),
  }))

  const defaultDue = new Date(Date.now() + 14*86400000).toISOString().split('T')[0]
  const [form, setForm] = useState<FormState>(invoice ? {
    number: invoice.number, title: invoice.title, status_raw: invoice.status_raw,
    due_date: invoice.due_date?.split('T')[0] ?? defaultDue, payment_method: invoice.payment_method,
    notes: invoice.notes, internal_notes: invoice.internal_notes,
    discount_percent: String(invoice.discount_percent), vat_rate: String(invoice.vat_rate ?? 0.19),
    customer_id: invoice.customer_id ?? '', site_id: invoice.site_id ?? '', quote_number: invoice.quote_number ?? '',
  } : {
    number: nextNumber, title: '', status_raw: 'Entwurf', due_date: defaultDue,
    payment_method: '', notes: '', internal_notes: '', discount_percent: '0', vat_rate: '0.19',
    customer_id: '', site_id: '', quote_number: '',
  })
  const [items, setItems] = useState<InvItem[]>(invoice ? toItems(invoice) : [emptyItem()])
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState('')

  const set = (k: keyof FormState) => (v: string) => setForm(f => ({ ...f, [k]: v }))
  const gross = calcGross(items, parseFloat(form.discount_percent || '0'), parseFloat(form.vat_rate || '0.19'))

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault(); setError('')
    startTransition(async () => {
      try {
        if (isNew) await createInvoice(form as any, items)
        else await updateInvoice(invoice!.id, form as any, items)
        onClose()
      } catch (err: any) { setError(err.message) }
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="w-full max-w-2xl rounded-none sm:rounded-3xl overflow-hidden flex flex-col h-full sm:max-h-[92vh]"
        style={{ background: 'var(--surface)', border: '1px solid var(--stroke)' }}>
        <div className="flex items-center justify-between px-6 py-5 border-b flex-shrink-0" style={{ borderColor: 'var(--stroke)' }}>
          <h2 className="font-bold text-lg">{isNew ? 'Neue Rechnung' : `Rechnung ${invoice.number}`}</h2>
          <button onClick={onClose} className="w-8 h-8 rounded-full flex items-center justify-center text-lg"
            style={{ background: 'var(--surface2)', color: 'var(--text2)' }}>×</button>
        </div>
        <form onSubmit={handleSubmit} className="overflow-y-auto flex-1">
          <div className="px-6 py-5 flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text2)' }}>Nummer</label>
                <input value={form.number} onChange={e => set('number')(e.target.value)} required
                  className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                  style={{ background: 'var(--surface2)', border: '1px solid var(--stroke)', color: 'var(--text)' }} />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text2)' }}>Titel</label>
                <input value={form.title} onChange={e => set('title')(e.target.value)} placeholder="z.B. Badezimmer Sanierung"
                  className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                  style={{ background: 'var(--surface2)', border: '1px solid var(--stroke)', color: 'var(--text)' }} />
              </div>
            </div>

            {!isNew && (
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text2)' }}>Status</label>
                <div className="flex gap-2 flex-wrap">
                  {STATUS.map(s => (
                    <button key={s} type="button" onClick={() => set('status_raw')(s)}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold"
                      style={{
                        background: form.status_raw === s ? STATUS_COLOR[s] + '22' : 'var(--surface2)',
                        border: `1px solid ${form.status_raw === s ? STATUS_COLOR[s] : 'var(--stroke)'}`,
                        color: form.status_raw === s ? STATUS_COLOR[s] : 'var(--text3)',
                      }}>{s}</button>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text2)' }}>Kunde</label>
                <select value={form.customer_id} onChange={e => set('customer_id')(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                  style={{ background: 'var(--surface2)', border: '1px solid var(--stroke)', color: 'var(--text)' }}>
                  <option value="">— Kein Kunde —</option>
                  {customers.map(c => <option key={c.id} value={c.id}>{custName(c)}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text2)' }}>Baustelle</label>
                <select value={form.site_id} onChange={e => set('site_id')(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                  style={{ background: 'var(--surface2)', border: '1px solid var(--stroke)', color: 'var(--text)' }}>
                  <option value="">— Keine Baustelle —</option>
                  {sites.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text2)' }}>Fällig am</label>
                <input type="date" value={form.due_date} onChange={e => set('due_date')(e.target.value)} required
                  className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                  style={{ background: 'var(--surface2)', border: '1px solid var(--stroke)', color: 'var(--text)' }} />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text2)' }}>MwSt. %</label>
                <select value={form.vat_rate} onChange={e => set('vat_rate')(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                  style={{ background: 'var(--surface2)', border: '1px solid var(--stroke)', color: 'var(--text)' }}>
                  <option value="0.19">19%</option>
                  <option value="0.07">7%</option>
                  <option value="0">0%</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text2)' }}>Gesamt-Rabatt %</label>
                <input type="number" min="0" max="100" step="0.1" value={form.discount_percent} onChange={e => set('discount_percent')(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                  style={{ background: 'var(--surface2)', border: '1px solid var(--stroke)', color: 'var(--text)' }} />
              </div>
            </div>

            <div className="border-t pt-4" style={{ borderColor: 'var(--stroke)' }}>
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-semibold" style={{ color: 'var(--text3)' }}>POSITIONEN</p>
                <span className="text-sm font-bold font-mono" style={{ color: 'var(--accent)' }}>{fmt(gross)} brutto</span>
              </div>
              <ItemsEditor items={items} onChange={setItems} />
            </div>

            <div className="border-t pt-4" style={{ borderColor: 'var(--stroke)' }}>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text2)' }}>Zahlungsart</label>
                  <input value={form.payment_method} onChange={e => set('payment_method')(e.target.value)} placeholder="z.B. Überweisung, Bar"
                    className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                    style={{ background: 'var(--surface2)', border: '1px solid var(--stroke)', color: 'var(--text)' }} />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text2)' }}>Angebotsnr. (Referenz)</label>
                  <input value={form.quote_number} onChange={e => set('quote_number')(e.target.value)} placeholder="A-0001"
                    className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                    style={{ background: 'var(--surface2)', border: '1px solid var(--stroke)', color: 'var(--text)' }} />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text2)' }}>Anmerkungen</label>
                <textarea value={form.notes} onChange={e => set('notes')(e.target.value)} rows={2}
                  className="w-full px-3 py-2.5 rounded-xl text-sm outline-none resize-none"
                  style={{ background: 'var(--surface2)', border: '1px solid var(--stroke)', color: 'var(--text)' }} />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text2)' }}>Interne Notizen</label>
                <textarea value={form.internal_notes} onChange={e => set('internal_notes')(e.target.value)} rows={2}
                  className="w-full px-3 py-2.5 rounded-xl text-sm outline-none resize-none"
                  style={{ background: 'var(--surface2)', border: '1px solid var(--stroke)', color: 'var(--text)' }} />
              </div>
            </div>

            {error && <div className="px-4 py-3 rounded-xl text-sm"
              style={{ background: 'rgba(255,69,58,0.1)', border: '1px solid rgba(255,69,58,0.3)', color: '#ff453a' }}>{error}</div>}
          </div>
          <div className="px-6 pb-6 flex gap-3 flex-shrink-0">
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


function PdfButton({ id, type, number }: { id: string; type: string; number: string }) {
  const [loading, setLoading] = useState(false)
  async function handleDownload() {
    setLoading(true)
    try {
      const res = await fetch(`/api/pdf?type=${type}&id=${id}`)
      const html = await res.text()
      const win = window.open('', '_blank')
      if (win) { win.document.write(html); win.document.close(); win.print() }
    } finally { setLoading(false) }
  }
  return (
    <button onClick={handleDownload} disabled={loading}
      className="px-4 py-2 rounded-xl text-xs font-semibold disabled:opacity-50"
      style={{ background: 'rgba(59,158,255,0.12)', color: '#3b9eff', border: '1px solid rgba(59,158,255,0.3)' }}>
      {loading ? '…' : '📄 PDF'}
    </button>
  )
}

function DeleteModal({ invoice, onClose }: { invoice: Invoice; onClose: () => void }) {
  const [isPending, startTransition] = useTransition()
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="w-full max-w-sm rounded-2xl p-5 flex flex-col gap-4 mx-4"
        style={{ background: 'var(--surface)', border: '1px solid var(--stroke)' }}>
        <h2 className="font-bold text-lg">Rechnung löschen?</h2>
        <p className="text-sm" style={{ color: 'var(--text2)' }}><strong>{invoice.number}</strong> wird dauerhaft gelöscht.</p>
        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 py-3 rounded-xl text-sm font-semibold"
            style={{ background: 'var(--surface2)', color: 'var(--text2)' }}>Abbrechen</button>
          <button onClick={() => startTransition(async () => { await deleteInvoice(invoice.id); onClose() })}
            disabled={isPending} className="flex-1 py-3 rounded-xl text-sm font-bold disabled:opacity-50"
            style={{ background: '#ff453a', color: '#fff' }}>{isPending ? '…' : 'Löschen'}</button>
        </div>
      </div>
    </div>
  )
}

export default function RechnungenClient({ initialInvoices, customers, sites, nextNumber }: {
  initialInvoices: Invoice[]; customers: Customer[]; sites: Site[]; nextNumber: string
}) {
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('Alle')
  const [modalOpen, setModalOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<Invoice | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Invoice | null>(null)
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const filtered = useMemo(() => {
    return initialInvoices.filter(inv => {
      const matchSearch = !search || inv.number.toLowerCase().includes(search.toLowerCase()) || (inv.title||'').toLowerCase().includes(search.toLowerCase())
      const overdue = new Date(inv.due_date) < new Date() && inv.status_raw !== 'Bezahlt' && inv.status_raw !== 'Storniert'
      const displayStatus = overdue ? 'Überfällig' : inv.status_raw
      const matchStatus = filterStatus === 'Alle' || displayStatus === filterStatus || inv.status_raw === filterStatus
      return matchSearch && matchStatus
    })
  }, [initialInvoices, search, filterStatus])

  const fmtDate = (d: string) => new Date(d).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })
  const calcInv = (inv: Invoice) => {
    const items = (inv.invoice_items ?? []).map((i: any) => ({ ...i, description: i.item_description||'', details: i.details||'', quantity: String(i.quantity), unit: i.unit||'Stk.', unit_price: String(i.unit_price), discount: String(i.discount||0) }))
    return calcGross(items, inv.discount_percent, inv.vat_rate ?? 0.19)
  }

  const totalOpen = filtered.filter(i => i.status_raw !== 'Bezahlt' && i.status_raw !== 'Storniert').reduce((s, i) => s + calcInv(i), 0)

  return (
    <>
      <div className="mb-6 flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-black tracking-tighter">Rechnungen</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text3)' }}>{initialInvoices.length} gesamt · {fmt(totalOpen)} offen</p>
        </div>
        <button onClick={() => { setEditTarget(null); setModalOpen(true) }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold hover:scale-[1.03] transition-all"
          style={{ background: 'var(--accent)', color: '#000' }}>
          <span className="text-lg leading-none">+</span> Neue Rechnung
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[...STATUS, 'Überfällig'].slice(0,4).map(s => {
          const count = initialInvoices.filter(inv => {
            const overdue = new Date(inv.due_date) < new Date() && inv.status_raw !== 'Bezahlt' && inv.status_raw !== 'Storniert'
            return s === 'Überfällig' ? overdue : inv.status_raw === s
          }).length
          return (
            <div key={s} className="rounded-2xl p-4" style={{ background: 'var(--surface)', border: '1px solid var(--stroke)' }}>
              <p className="text-xl font-black" style={{ color: STATUS_COLOR[s] }}>{count}</p>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text3)' }}>{s}</p>
            </div>
          )
        })}
      </div>

      {/* Search + Filter */}
      <div className="flex gap-3 mb-4">
        <div className="relative flex-1">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm" style={{ color: 'var(--text3)' }}>🔍</span>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Suche nach Nummer, Titel…"
            className="w-full pl-10 pr-4 py-3 rounded-xl text-sm outline-none"
            style={{ background: 'var(--surface)', border: '1px solid var(--stroke)', color: 'var(--text)' }} />
        </div>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
          className="px-3 py-3 rounded-xl text-sm outline-none"
          style={{ background: 'var(--surface)', border: '1px solid var(--stroke)', color: 'var(--text)' }}>
          <option>Alle</option>
          {[...STATUS, 'Überfällig'].map(s => <option key={s}>{s}</option>)}
        </select>
      </div>

      <div className="rounded-2xl overflow-hidden" style={{ background: 'var(--surface)', border: '1px solid var(--stroke)' }}>
        <div className="px-5 py-4 border-b" style={{ borderColor: 'var(--stroke)' }}><h2 className="font-bold">Alle Rechnungen</h2></div>
        {filtered.length === 0 && <p className="px-5 py-12 text-center text-sm" style={{ color: 'var(--text3)' }}>Keine Rechnungen gefunden</p>}
        {filtered.map(inv => {
          const overdue = new Date(inv.due_date) < new Date() && inv.status_raw !== 'Bezahlt' && inv.status_raw !== 'Storniert'
          const displayStatus = overdue ? 'Überfällig' : inv.status_raw
          const color = STATUS_COLOR[displayStatus] ?? '#606060'
          const isExpanded = expandedId === inv.id
          const gross = calcInv(inv)
          return (
            <div key={inv.id} className="border-b last:border-0" style={{ borderColor: 'var(--stroke)' }}>
              <div className="flex items-center gap-4 px-5 py-4 cursor-pointer hover:bg-white/[0.02] transition-colors"
                onClick={() => setExpandedId(isExpanded ? null : inv.id)}>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold">{inv.number}</p>
                    {inv.title && <p className="text-xs truncate" style={{ color: 'var(--text3)' }}>{inv.title}</p>}
                  </div>
                  <p className="text-xs" style={{ color: overdue ? '#ff453a' : 'var(--text3)' }}>
                    {inv.customers ? custName(inv.customers) : '—'}
                    {' · '}Fällig: {fmtDate(inv.due_date)}
                  </p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-mono font-semibold">{fmt(gross)}</p>
                  <span className="text-xs px-2 py-0.5 rounded-md"
                    style={{ background: color + '22', color }}>{displayStatus}</span>
                </div>
                <span className="text-xs ml-2" style={{ color: 'var(--text3)', transform: isExpanded ? 'rotate(180deg)' : 'none', display: 'inline-block', transition: 'transform 0.2s' }}>▼</span>
              </div>
              {isExpanded && (
                <div className="px-5 pb-4 pt-1" style={{ borderTop: '1px solid var(--stroke)' }}>
                  <div className="grid sm:grid-cols-3 gap-x-8 gap-y-2 mb-4 text-sm">
                    {inv.construction_sites && <div><p className="text-xs" style={{ color: 'var(--text3)' }}>Baustelle</p><p>{inv.construction_sites.name}</p></div>}
                    {inv.payment_method && <div><p className="text-xs" style={{ color: 'var(--text3)' }}>Zahlungsart</p><p>{inv.payment_method}</p></div>}
                    {inv.quote_number && <div><p className="text-xs" style={{ color: 'var(--text3)' }}>Angebotsnr.</p><p>{inv.quote_number}</p></div>}
                    {inv.notes && <div className="sm:col-span-3"><p className="text-xs" style={{ color: 'var(--text3)' }}>Anmerkungen</p><p>{inv.notes}</p></div>}
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => { setEditTarget(inv); setModalOpen(true) }}
                      className="px-4 py-2 rounded-xl text-xs font-semibold"
                      style={{ background: 'var(--surface2)', color: 'var(--text)' }}>Bearbeiten</button>
                    <PdfButton id={inv.id} type="invoice" number={inv.number} />
                    <button onClick={() => setDeleteTarget(inv)}
                      className="px-4 py-2 rounded-xl text-xs font-semibold"
                      style={{ background: 'rgba(255,69,58,0.1)', color: '#ff453a' }}>Löschen</button>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {modalOpen && <InvoiceModal invoice={editTarget} customers={customers} sites={sites} nextNumber={nextNumber} onClose={() => { setModalOpen(false); setEditTarget(null) }} />}
      {deleteTarget && <DeleteModal invoice={deleteTarget} onClose={() => setDeleteTarget(null)} />}
    </>
  )
}
