'use client'

import { useState, useTransition } from 'react'
import { updateCompany } from '@/app/dashboard/einstellungen/actions'

type Company = {
  id: string; name: string; tagline: string; street: string; zip: string; city: string; country: string
  phone: string; email: string; website: string; tax_number: string; vat_id: string
  iban: string; bic: string; bank: string; vat_rate: number; logo_url: string | null
  quote_prefix: string; invoice_prefix: string; payment_term_days: number; quote_valid_days: number
  default_notes: string; footer_text: string
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl overflow-hidden" style={{ background: 'var(--surface)', border: '1px solid var(--stroke)' }}>
      <div className="px-6 py-4 border-b" style={{ borderColor: 'var(--stroke)' }}>
        <h2 className="font-bold">{title}</h2>
      </div>
      <div className="px-6 py-5">{children}</div>
    </div>
  )
}

function Field({ label, value, onChange, type = 'text', placeholder = '', hint = '' }: {
  label: string; value: string; onChange: (v: string) => void; type?: string; placeholder?: string; hint?: string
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
      {hint && <p className="text-xs mt-1" style={{ color: 'var(--text3)' }}>{hint}</p>}
    </div>
  )
}

export default function EinstellungenClient({ company }: { company: Company }) {
  const [form, setForm] = useState({
    name: company.name || '',
    tagline: company.tagline || '',
    street: company.street || '',
    zip: company.zip || '',
    city: company.city || '',
    country: company.country || 'Deutschland',
    phone: company.phone || '',
    email: company.email || '',
    website: company.website || '',
    tax_number: company.tax_number || '',
    vat_id: company.vat_id || '',
    iban: company.iban || '',
    bic: company.bic || '',
    bank: company.bank || '',
    vat_rate: String(company.vat_rate ?? 0.19),
    quote_prefix: company.quote_prefix || 'ANG-',
    invoice_prefix: company.invoice_prefix || 'RE-',
    payment_term_days: String(company.payment_term_days ?? 14),
    quote_valid_days: String(company.quote_valid_days ?? 30),
    default_notes: company.default_notes || '',
    footer_text: company.footer_text || '',
  })
  const [isPending, startTransition] = useTransition()
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  const set = (k: keyof typeof form) => (v: string) => setForm(f => ({ ...f, [k]: v }))

  function handleSave(e: React.FormEvent) {
    e.preventDefault(); setError(''); setSaved(false)
    startTransition(async () => {
      try {
        await updateCompany(form as any)
        setSaved(true)
        setTimeout(() => setSaved(false), 3000)
      } catch (err: any) { setError(err.message) }
    })
  }

  return (
    <form onSubmit={handleSave}>
      <div className="mb-6 flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-black tracking-tighter">Einstellungen</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text3)' }}>Firmenprofil, Dokumente & Zahlungsinfos</p>
        </div>
        <button type="submit" disabled={isPending}
          className="px-5 py-2.5 rounded-xl text-sm font-bold disabled:opacity-50 transition-all"
          style={{ background: saved ? '#30d158' : 'var(--accent)', color: '#000' }}>
          {isPending ? '…' : saved ? '✓ Gespeichert' : 'Speichern'}
        </button>
      </div>

      <div className="flex flex-col gap-6">
        <Section title="Firmenprofil">
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Firmenname *" value={form.name} onChange={set('name')} placeholder="Musterfirma GmbH" />
            <Field label="Slogan / Tagline" value={form.tagline} onChange={set('tagline')} placeholder="Ihr Handwerker des Vertrauens" />
            <Field label="Telefon" value={form.phone} onChange={set('phone')} placeholder="+49 89 123456" />
            <Field label="E-Mail" value={form.email} onChange={set('email')} type="email" placeholder="info@firma.de" />
            <Field label="Website" value={form.website} onChange={set('website')} placeholder="www.firma.de" />
          </div>
        </Section>

        <Section title="Adresse">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2"><Field label="Straße & Nr." value={form.street} onChange={set('street')} placeholder="Musterstraße 1" /></div>
            <Field label="PLZ" value={form.zip} onChange={set('zip')} placeholder="80331" />
            <Field label="Stadt" value={form.city} onChange={set('city')} placeholder="München" />
            <Field label="Land" value={form.country} onChange={set('country')} />
          </div>
        </Section>

        <Section title="Steuer & MwSt.">
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Steuernummer" value={form.tax_number} onChange={set('tax_number')} placeholder="123/456/78901" />
            <Field label="USt-IdNr." value={form.vat_id} onChange={set('vat_id')} placeholder="DE123456789" />
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text2)' }}>Standard-MwSt.</label>
              <select value={form.vat_rate} onChange={e => set('vat_rate')(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                style={{ background: 'var(--surface2)', border: '1px solid var(--stroke)', color: 'var(--text)' }}>
                <option value="0.19">19%</option>
                <option value="0.07">7%</option>
                <option value="0">0% (Kleinunternehmer)</option>
              </select>
            </div>
          </div>
        </Section>

        <Section title="Bankverbindung">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2"><Field label="IBAN" value={form.iban} onChange={set('iban')} placeholder="DE89 3704 0044 0532 0130 00" /></div>
            <Field label="BIC" value={form.bic} onChange={set('bic')} placeholder="COBADEFFXXX" />
            <Field label="Bank" value={form.bank} onChange={set('bank')} placeholder="Commerzbank" />
          </div>
        </Section>

        <Section title="Dokument-Einstellungen">
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Angebots-Präfix" value={form.quote_prefix} onChange={set('quote_prefix')} placeholder="ANG-" hint="z.B. ANG- → ANG-2024-0001" />
            <Field label="Rechnungs-Präfix" value={form.invoice_prefix} onChange={set('invoice_prefix')} placeholder="RE-" hint="z.B. RE- → RE-2024-0001" />
            <Field label="Zahlungsziel (Tage)" value={form.payment_term_days} onChange={set('payment_term_days')} type="number" placeholder="14" />
            <Field label="Angebot gültig (Tage)" value={form.quote_valid_days} onChange={set('quote_valid_days')} type="number" placeholder="30" />
          </div>
        </Section>

        <Section title="Standard-Texte">
          <div className="flex flex-col gap-4">
            <Field label="Standard-Anmerkungen (erscheint auf jedem Dokument)" value={form.default_notes} onChange={set('default_notes')} type="textarea" placeholder="Vielen Dank für Ihren Auftrag..." />
            <Field label="Fußzeile" value={form.footer_text} onChange={set('footer_text')} type="textarea" placeholder="Steuernummer: 123/456/78901 · IBAN: DE89..." />
          </div>
        </Section>

        {error && <div className="px-4 py-3 rounded-xl text-sm"
          style={{ background: 'rgba(255,69,58,0.1)', border: '1px solid rgba(255,69,58,0.3)', color: '#ff453a' }}>{error}</div>}
      </div>
    </form>
  )
}
