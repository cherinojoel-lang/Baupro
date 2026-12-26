import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'

const STATUS_COLOR: Record<string, string> = {
  Entwurf: '#888', Gesendet: '#1a76d2', Angenommen: '#1e7e34',
  Berechnet: '#7a9900', Abgelehnt: '#d93025', Abgelaufen: '#e37400',
  Bezahlt: '#1e7e34', Storniert: '#d93025', Überfällig: '#d93025',
}
const STATUS_BG: Record<string, string> = {
  Entwurf: '#f0f0f0', Gesendet: '#e8f0fe', Angenommen: '#e6f4ea',
  Berechnet: '#f0f8d0', Abgelehnt: '#fce8e6', Abgelaufen: '#fef3e2',
  Bezahlt: '#e6f4ea', Storniert: '#fce8e6', Überfällig: '#fce8e6',
}
const fmt = (n: number) => new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(n)
function calcGross(doc: any): number {
  const items: any[] = doc.quote_items ?? doc.invoice_items ?? []
  const subtotal = items.reduce((s: number, i: any) => s + (i.quantity ?? 0) * (i.unit_price ?? 0), 0)
  const net = subtotal * (1 - (doc.discount_percent ?? 0) / 100)
  return net * (1 + (doc.vat_rate ?? 0.19))
}
const fmtDate = (s: string) => new Date(s).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })

export default async function DashboardPage() {
  const supabase = await createClient()
  const [{ data: quotes }, { data: invoices }, { data: sites }, { data: customers }] = await Promise.all([
    supabase.from('quotes').select('*, quote_items(quantity, unit_price)').order('created_at', { ascending: false }),
    supabase.from('invoices').select('*, invoice_items(quantity, unit_price)').order('created_at', { ascending: false }),
    supabase.from('construction_sites').select('*'),
    supabase.from('customers').select('id'),
  ])

  const q = quotes ?? []
  const inv = invoices ?? []
  const openQuotes = q.filter((x: any) => !['Abgelehnt', 'Abgelaufen', 'Berechnet'].includes(x.status_raw))
  const openInvoices = inv.filter((x: any) => !['Bezahlt', 'Storniert'].includes(x.status_raw))
  const overdueInvoices = openInvoices.filter((x: any) => new Date(x.due_date) < new Date())

  const kpis = [
    { label: 'Offene Angebote', value: openQuotes.length, sub: fmt(openQuotes.reduce((s: number, x: any) => s + calcGross(x), 0)), accent: true },
    { label: 'Offene Rechnungen', value: openInvoices.length, sub: fmt(openInvoices.reduce((s: number, x: any) => s + calcGross(x), 0)), blue: true },
    { label: 'Überfällig', value: overdueInvoices.length, sub: fmt(overdueInvoices.reduce((s: number, x: any) => s + calcGross(x), 0)), danger: overdueInvoices.length > 0 },
    { label: 'Kunden', value: (customers ?? []).length, sub: `${(sites ?? []).length} Baustellen` },
  ]

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-6 py-4 md:py-8">
      <p className="text-sm mb-6" style={{ color: 'var(--text3)' }}>
        {new Date().toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
      </p>

      {/* KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {kpis.map((kpi, i) => {
          const numColor = kpi.accent ? 'var(--accent)' : kpi.blue ? 'var(--info)' : kpi.danger ? 'var(--danger)' : 'var(--text)'
          const subColor = kpi.accent ? 'var(--accent)' : kpi.blue ? 'var(--info)' : kpi.danger ? 'var(--danger)' : 'var(--text3)'
          const borderColor = kpi.accent ? 'rgba(200,255,0,0.2)' : kpi.blue ? 'rgba(96,165,250,0.15)' : kpi.danger ? 'rgba(255,68,68,0.15)' : 'var(--stroke)'
          return (
            <div key={kpi.label} className="rounded-2xl p-5 animate-fade-up card"
              style={{ background: 'var(--surface)', border: `1px solid ${borderColor}`, animationDelay: `${i * 0.05}s` }}>
              <p className="text-3xl font-black tracking-tight" style={{ color: numColor }}>{kpi.value}</p>
              <p className="text-xs mt-1.5" style={{ color: 'var(--text3)' }}>{kpi.label}</p>
              <p className="text-xs mt-0.5 font-mono font-semibold" style={{ color: subColor }}>{kpi.sub}</p>
            </div>
          )
        })}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Quotes */}
        <div className="rounded-2xl overflow-hidden animate-fade-up card" style={{ background: 'var(--surface)', border: '1px solid var(--stroke)', animationDelay: '0.15s' }}>
          <div className="px-5 py-4 border-b flex items-center justify-between" style={{ borderColor: 'var(--stroke)' }}>
            <h2 className="font-semibold text-sm">Letzte Angebote</h2>
            <Link href="/dashboard/angebote" className="text-xs font-medium" style={{ color: 'var(--text3)' }}>Alle →</Link>
          </div>
          {q.length === 0 && <p className="px-5 py-10 text-center text-sm" style={{ color: 'var(--text3)' }}>Noch keine Angebote</p>}
          {q.slice(0, 6).map((x: any) => (
            <div key={x.id} className="flex items-center justify-between px-5 py-3 border-b last:border-0 row-hover" style={{ borderColor: 'var(--stroke)' }}>
              <div>
                <p className="text-sm font-semibold">{x.number}</p>
                {x.title && <p className="text-xs truncate max-w-40" style={{ color: 'var(--text3)' }}>{x.title}</p>}
                <p className="text-xs" style={{ color: 'var(--text3)' }}>{fmtDate(x.created_at)}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-mono font-semibold tabular">{fmt(calcGross(x))}</p>
                <span className="text-xs px-1.5 py-0.5 rounded-md"
                  style={{ background: STATUS_BG[x.status_raw] ?? '#f0f0f0', color: STATUS_COLOR[x.status_raw] ?? '#888' }}>
                  {x.status_raw}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Invoices */}
        <div className="rounded-2xl overflow-hidden animate-fade-up card" style={{ background: 'var(--surface)', border: '1px solid var(--stroke)', animationDelay: '0.2s' }}>
          <div className="px-5 py-4 border-b flex items-center justify-between" style={{ borderColor: 'var(--stroke)' }}>
            <h2 className="font-semibold text-sm">Letzte Rechnungen</h2>
            <Link href="/dashboard/rechnungen" className="text-xs font-medium" style={{ color: 'var(--text3)' }}>Alle →</Link>
          </div>
          {inv.length === 0 && <p className="px-5 py-10 text-center text-sm" style={{ color: 'var(--text3)' }}>Noch keine Rechnungen</p>}
          {inv.slice(0, 6).map((x: any) => {
            const overdue = new Date(x.due_date) < new Date() && !['Bezahlt', 'Storniert'].includes(x.status_raw)
            const label = overdue ? 'Überfällig' : x.status_raw
            return (
              <div key={x.id} className="flex items-center justify-between px-5 py-3 border-b last:border-0 row-hover" style={{ borderColor: 'var(--stroke)' }}>
                <div>
                  <p className="text-sm font-semibold">{x.number}</p>
                  {x.title && <p className="text-xs truncate max-w-40" style={{ color: 'var(--text3)' }}>{x.title}</p>}
                  <p className="text-xs" style={{ color: overdue ? '#d93025' : 'var(--text3)' }}>Fällig: {fmtDate(x.due_date)}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-mono font-semibold tabular">{fmt(calcGross(x))}</p>
                  <span className="text-xs px-1.5 py-0.5 rounded-md"
                    style={{ background: STATUS_BG[label] ?? '#f0f0f0', color: STATUS_COLOR[label] ?? '#888' }}>
                    {label}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
