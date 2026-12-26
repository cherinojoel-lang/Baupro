'use client'

import { useState, useTransition, useMemo } from 'react'
import { createCustomer, updateCustomer, deleteCustomer } from '@/app/dashboard/kunden/actions'

type Customer = {
  id: string
  type_raw: string
  company_name: string
  first_name: string
  last_name: string
  email: string
  phone: string
  mobile: string
  street: string
  zip: string
  city: string
  country: string
  website: string
  tax_number: string
  vat_id: string
  notes: string
}

const empty: Omit<Customer, 'id'> = {
  type_raw: 'Firma', company_name: '', first_name: '', last_name: '',
  email: '', phone: '', mobile: '', street: '', zip: '', city: '',
  country: 'Deutschland', website: '', tax_number: '', vat_id: '', notes: '',
}

function displayName(c: Customer) {
  if (c.type_raw === 'Firma' && c.company_name) return c.company_name
  const full = [c.first_name, c.last_name].filter(Boolean).join(' ')
  return full || 'Unbenannter Kunde'
}

function initials(name: string) {
  return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
}

function Field({ label, name, value, onChange, type = 'text', placeholder = '' }: {
  label: string; name: string; value: string; onChange: (v: string) => void
  type?: string; placeholder?: string
}) {
  return (
    <div>
      <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text2)' }}>{label}</label>
      {type === 'textarea'
        ? <textarea name={name} value={value} onChange={e => onChange(e.target.value)} rows={3} placeholder={placeholder}
            className="w-full px-3 py-2.5 rounded-xl text-sm outline-none resize-none"
            style={{ background: 'var(--surface2)', border: '1px solid var(--stroke)', color: 'var(--text)' }} />
        : <input type={type} name={name} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
            className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
            style={{ background: 'var(--surface2)', border: '1px solid var(--stroke)', color: 'var(--text)' }} />
      }
    </div>
  )
}

function CustomerModal({ customer, onClose }: { customer: Customer | null; onClose: () => void }) {
  const isNew = !customer
  const [form, setForm] = useState<Omit<Customer, 'id'>>(customer ? { ...customer } : { ...empty })
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState('')

  function set(key: keyof typeof form) {
    return (v: string) => setForm(f => ({ ...f, [key]: v }))
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    startTransition(async () => {
      try {
        const data = form as Record<string, string>
        if (isNew) await createCustomer(data)
        else await updateCustomer(customer!.id, data)
        onClose()
      } catch (err: any) {
        setError(err.message)
      }
    })
  }

  const isFirm = form.type_raw === 'Firma'

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="w-full max-w-lg rounded-3xl overflow-hidden flex flex-col max-h-[90vh]"
        style={{ background: 'var(--surface)', border: '1px solid var(--stroke)' }}>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b flex-shrink-0" style={{ borderColor: 'var(--stroke)' }}>
          <h2 className="font-bold text-lg">{isNew ? 'Neuer Kunde' : 'Kunde bearbeiten'}</h2>
          <button onClick={onClose} className="w-8 h-8 rounded-full flex items-center justify-center text-lg"
            style={{ background: 'var(--surface2)', color: 'var(--text2)' }}>×</button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="overflow-y-auto flex-1">
          <div className="px-6 py-5 flex flex-col gap-4">

            {/* Type toggle */}
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text2)' }}>Typ</label>
              <div className="flex rounded-xl p-1" style={{ background: 'var(--surface2)' }}>
                {['Firma', 'Privat'].map(t => (
                  <button key={t} type="button" onClick={() => set('type_raw')(t)}
                    className="flex-1 py-2 rounded-lg text-sm font-semibold transition-all"
                    style={{
                      background: form.type_raw === t ? 'var(--stroke)' : 'transparent',
                      color: form.type_raw === t ? 'var(--text)' : 'var(--text3)',
                    }}>{t}</button>
                ))}
              </div>
            </div>

            {isFirm && <Field label="Firmenname" name="company_name" value={form.company_name} onChange={set('company_name')} placeholder="Musterfirma GmbH" />}

            <div className="grid grid-cols-2 gap-3">
              <Field label="Vorname" name="first_name" value={form.first_name} onChange={set('first_name')} placeholder="Max" />
              <Field label="Nachname" name="last_name" value={form.last_name} onChange={set('last_name')} placeholder="Mustermann" />
            </div>

            <div className="border-t pt-4" style={{ borderColor: 'var(--stroke)' }}>
              <p className="text-xs font-semibold mb-3" style={{ color: 'var(--text3)' }}>KONTAKT</p>
              <div className="flex flex-col gap-3">
                <Field label="E-Mail" name="email" value={form.email} onChange={set('email')} type="email" placeholder="max@firma.de" />
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Telefon" name="phone" value={form.phone} onChange={set('phone')} placeholder="+49 89 123456" />
                  <Field label="Mobil" name="mobile" value={form.mobile} onChange={set('mobile')} placeholder="+49 171 123456" />
                </div>
                <Field label="Website" name="website" value={form.website} onChange={set('website')} placeholder="www.firma.de" />
              </div>
            </div>

            <div className="border-t pt-4" style={{ borderColor: 'var(--stroke)' }}>
              <p className="text-xs font-semibold mb-3" style={{ color: 'var(--text3)' }}>ADRESSE</p>
              <div className="flex flex-col gap-3">
                <Field label="Straße & Nr." name="street" value={form.street} onChange={set('street')} placeholder="Musterstraße 1" />
                <div className="grid grid-cols-3 gap-3">
                  <Field label="PLZ" name="zip" value={form.zip} onChange={set('zip')} placeholder="80331" />
                  <div className="col-span-2">
                    <Field label="Stadt" name="city" value={form.city} onChange={set('city')} placeholder="München" />
                  </div>
                </div>
                <Field label="Land" name="country" value={form.country} onChange={set('country')} />
              </div>
            </div>

            {isFirm && (
              <div className="border-t pt-4" style={{ borderColor: 'var(--stroke)' }}>
                <p className="text-xs font-semibold mb-3" style={{ color: 'var(--text3)' }}>STEUERDATEN</p>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Steuernummer" name="tax_number" value={form.tax_number} onChange={set('tax_number')} placeholder="123/456/78901" />
                  <Field label="USt-IdNr." name="vat_id" value={form.vat_id} onChange={set('vat_id')} placeholder="DE123456789" />
                </div>
              </div>
            )}

            <div className="border-t pt-4" style={{ borderColor: 'var(--stroke)' }}>
              <Field label="Notizen" name="notes" value={form.notes} onChange={set('notes')} type="textarea" placeholder="Interne Anmerkungen..." />
            </div>

            {error && (
              <div className="px-4 py-3 rounded-xl text-sm"
                style={{ background: 'rgba(255,69,58,0.1)', border: '1px solid rgba(255,69,58,0.3)', color: '#ff453a' }}>
                {error}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-6 pb-6 flex gap-3 flex-shrink-0">
            <button type="button" onClick={onClose}
              className="flex-1 py-3 rounded-xl text-sm font-semibold"
              style={{ background: 'var(--surface2)', color: 'var(--text2)' }}>
              Abbrechen
            </button>
            <button type="submit" disabled={isPending}
              className="flex-1 py-3 rounded-xl text-sm font-bold disabled:opacity-50"
              style={{ background: 'var(--accent)', color: '#000' }}>
              {isPending ? '…' : isNew ? 'Erstellen' : 'Speichern'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function DeleteModal({ customer, onClose }: { customer: Customer; onClose: () => void }) {
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState('')

  function handleDelete() {
    startTransition(async () => {
      try {
        await deleteCustomer(customer.id)
        onClose()
      } catch (err: any) {
        setError(err.message)
      }
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="w-full max-w-sm rounded-2xl p-5 flex flex-col gap-4 mx-4"
        style={{ background: 'var(--surface)', border: '1px solid var(--stroke)' }}>
        <h2 className="font-bold text-lg">Kunde löschen?</h2>
        <p className="text-sm" style={{ color: 'var(--text2)' }}>
          <strong>{displayName(customer)}</strong> wird dauerhaft gelöscht. Diese Aktion kann nicht rückgängig gemacht werden.
        </p>
        {error && <p className="text-sm" style={{ color: '#ff453a' }}>{error}</p>}
        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 py-3 rounded-xl text-sm font-semibold"
            style={{ background: 'var(--surface2)', color: 'var(--text2)' }}>Abbrechen</button>
          <button onClick={handleDelete} disabled={isPending}
            className="flex-1 py-3 rounded-xl text-sm font-bold disabled:opacity-50"
            style={{ background: '#ff453a', color: '#fff' }}>
            {isPending ? '…' : 'Löschen'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function KundenClient({ initialCustomers }: { initialCustomers: Customer[] }) {
  const [search, setSearch] = useState('')
  const [editCustomer, setEditCustomer] = useState<Customer | null | 'new'>('new' as any)
  const [deleteTarget, setDeleteTarget] = useState<Customer | null>(null)
  const [expandedId, setExpandedId] = useState<string | null>(null)

  // reset to null after mount so modal doesn't open on load
  const [modalOpen, setModalOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<Customer | null>(null)

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    if (!q) return initialCustomers
    return initialCustomers.filter(c =>
      displayName(c).toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.city.toLowerCase().includes(q)
    )
  }, [search, initialCustomers])

  const companies = initialCustomers.filter(c => c.type_raw === 'Firma')
  const persons = initialCustomers.filter(c => c.type_raw === 'Privat')

  return (
    <>
      {/* Header */}
      <div className="mb-6 flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-black tracking-tighter">Kunden</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text3)' }}>
            {initialCustomers.length} gesamt · {companies.length} Firmen · {persons.length} Privat
          </p>
        </div>
        <button onClick={() => { setEditTarget(null); setModalOpen(true) }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all hover:scale-[1.03]"
          style={{ background: 'var(--accent)', color: '#000' }}>
          <span className="text-lg leading-none">+</span> Neuer Kunde
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Gesamt', value: initialCustomers.length, color: 'var(--accent)' },
          { label: 'Firmen', value: companies.length, color: '#3b9eff' },
          { label: 'Privat', value: persons.length, color: '#30d158' },
        ].map(kpi => (
          <div key={kpi.label} className="rounded-2xl p-5" style={{ background: 'var(--surface)', border: '1px solid var(--stroke)' }}>
            <p className="text-2xl font-black" style={{ color: kpi.color }}>{kpi.value}</p>
            <p className="text-xs mt-1" style={{ color: 'var(--text3)' }}>{kpi.label}</p>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm" style={{ color: 'var(--text3)' }}>🔍</span>
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Suche nach Name, E-Mail, Stadt…"
          className="w-full pl-10 pr-4 py-3 rounded-xl text-sm outline-none"
          style={{ background: 'var(--surface)', border: '1px solid var(--stroke)', color: 'var(--text)' }}
        />
      </div>

      {/* List */}
      <div className="rounded-2xl overflow-hidden" style={{ background: 'var(--surface)', border: '1px solid var(--stroke)' }}>
        <div className="px-5 py-4 border-b flex items-center justify-between" style={{ borderColor: 'var(--stroke)' }}>
          <h2 className="font-bold">Alle Kunden</h2>
          {search && <span className="text-xs" style={{ color: 'var(--text3)' }}>{filtered.length} Ergebnis{filtered.length !== 1 ? 'se' : ''}</span>}
        </div>

        {filtered.length === 0 && (
          <p className="px-5 py-12 text-center text-sm" style={{ color: 'var(--text3)' }}>
            {search ? 'Keine Kunden gefunden' : 'Noch keine Kunden'}
          </p>
        )}

        {filtered.map(customer => {
          const name = displayName(customer)
          const isFirm = customer.type_raw === 'Firma'
          const isExpanded = expandedId === customer.id
          const contact = [customer.phone || customer.mobile, customer.email].filter(Boolean).join(' · ')

          return (
            <div key={customer.id} className="border-b last:border-0" style={{ borderColor: 'var(--stroke)' }}>
              {/* Row */}
              <div
                className="flex items-center gap-4 px-5 py-4 cursor-pointer hover:bg-white/[0.02] transition-colors"
                onClick={() => setExpandedId(isExpanded ? null : customer.id)}
              >
                <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-bold"
                  style={{ background: isFirm ? 'rgba(59,158,255,0.12)' : 'rgba(48,209,88,0.12)', color: isFirm ? '#3b9eff' : '#30d158' }}>
                  {initials(name)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate">{name}</p>
                  <p className="text-xs truncate" style={{ color: 'var(--text3)' }}>
                    {[customer.city, customer.email].filter(Boolean).join(' · ')}
                  </p>
                </div>
                <span className="text-xs px-2 py-1 rounded-lg flex-shrink-0 mr-2"
                  style={{ background: isFirm ? 'rgba(59,158,255,0.12)' : 'rgba(48,209,88,0.12)', color: isFirm ? '#3b9eff' : '#30d158' }}>
                  {customer.type_raw}
                </span>
                <span className="text-xs" style={{ color: 'var(--text3)', transform: isExpanded ? 'rotate(180deg)' : 'none', display: 'inline-block', transition: 'transform 0.2s' }}>▼</span>
              </div>

              {/* Expanded detail */}
              {isExpanded && (
                <div className="px-5 pb-4 pt-1" style={{ borderTop: '1px solid var(--stroke)' }}>
                  <div className="grid sm:grid-cols-2 gap-x-8 gap-y-2 mb-4">
                    {customer.street && (
                      <div>
                        <p className="text-xs" style={{ color: 'var(--text3)' }}>Adresse</p>
                        <p className="text-sm">{customer.street}, {customer.zip} {customer.city}</p>
                      </div>
                    )}
                    {contact && (
                      <div>
                        <p className="text-xs" style={{ color: 'var(--text3)' }}>Kontakt</p>
                        <p className="text-sm">{contact}</p>
                      </div>
                    )}
                    {customer.website && (
                      <div>
                        <p className="text-xs" style={{ color: 'var(--text3)' }}>Website</p>
                        <p className="text-sm">{customer.website}</p>
                      </div>
                    )}
                    {customer.vat_id && (
                      <div>
                        <p className="text-xs" style={{ color: 'var(--text3)' }}>USt-IdNr.</p>
                        <p className="text-sm">{customer.vat_id}</p>
                      </div>
                    )}
                    {customer.notes && (
                      <div className="sm:col-span-2">
                        <p className="text-xs" style={{ color: 'var(--text3)' }}>Notizen</p>
                        <p className="text-sm">{customer.notes}</p>
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => { setEditTarget(customer); setModalOpen(true) }}
                      className="px-4 py-2 rounded-xl text-xs font-semibold"
                      style={{ background: 'var(--surface2)', color: 'var(--text)' }}>
                      Bearbeiten
                    </button>
                    <button onClick={() => setDeleteTarget(customer)}
                      className="px-4 py-2 rounded-xl text-xs font-semibold"
                      style={{ background: 'rgba(255,69,58,0.1)', color: '#ff453a' }}>
                      Löschen
                    </button>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Modals */}
      {modalOpen && (
        <CustomerModal
          customer={editTarget}
          onClose={() => { setModalOpen(false); setEditTarget(null) }}
        />
      )}
      {deleteTarget && (
        <DeleteModal
          customer={deleteTarget}
          onClose={() => setDeleteTarget(null)}
        />
      )}
    </>
  )
}
