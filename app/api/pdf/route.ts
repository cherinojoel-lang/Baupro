import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

function fmt(n: number) {
  return new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(n)
}
function fmtDate(d: string) {
  return new Date(d).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const type = searchParams.get('type') // 'quote' | 'invoice'
  const id = searchParams.get('id')
  if (!type || !id) return NextResponse.json({ error: 'Missing params' }, { status: 400 })

  const supabase = await createClient()
  const { data: _authData } = await supabase.auth.getUser(); const user = _authData?.user
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: company } = await supabase.from('companies').select('*').single()

  let doc: any = null
  let items: any[] = []

  if (type === 'quote') {
    const { data } = await supabase.from('quotes').select('*, quote_items(*), customers(*)').eq('id', id).single()
    doc = data
    items = data?.quote_items ?? []
  } else {
    const { data } = await supabase.from('invoices').select('*, invoice_items(*), customers(*)').eq('id', id).single()
    doc = data
    items = data?.invoice_items ?? []
  }

  if (!doc) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const customer = doc.customers
  const custName = customer
    ? (customer.type_raw === 'Firma' && customer.company_name ? customer.company_name : [customer.first_name, customer.last_name].filter(Boolean).join(' '))
    : '—'

  const vatRate = type === 'invoice' ? (doc.vat_rate ?? 0.19) : (company?.vat_rate ?? 0.19)
  const discountPct = doc.discount_percent ?? 0

  const itemRows = items.map((it: any) => {
    const sub = (it.quantity ?? 0) * (it.unit_price ?? 0)
    const disc = sub * ((it.discount ?? 0) / 100)
    return { ...it, subtotal: sub - disc }
  })

  const subtotalNet = itemRows.reduce((s: number, i: any) => s + i.subtotal, 0)
  const discountAmt = subtotalNet * (discountPct / 100)
  const totalNet = subtotalNet - discountAmt
  const vatAmt = totalNet * vatRate
  const totalGross = totalNet + vatAmt

  const isInvoice = type === 'invoice'
  const title = isInvoice ? 'RECHNUNG' : 'ANGEBOT'
  const accentColor = '#C8FF00'

  const html = `<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="UTF-8">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: -apple-system, Arial, sans-serif; font-size: 11pt; color: #1a1a1a; background: #fff; padding: 40px; }
  .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 40px; }
  .company-name { font-size: 22pt; font-weight: 900; letter-spacing: -0.5px; }
  .doc-type { font-size: 28pt; font-weight: 900; color: #1a1a1a; text-align: right; }
  .doc-number { font-size: 11pt; color: #666; text-align: right; margin-top: 4px; }
  .accent { color: ${accentColor}; }
  .meta { display: flex; gap: 40px; margin-bottom: 32px; }
  .meta-block { flex: 1; }
  .meta-label { font-size: 8pt; font-weight: 600; color: #999; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 6px; }
  .meta-value { font-size: 10pt; line-height: 1.5; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
  thead th { background: #f5f5f5; padding: 8px 12px; text-align: left; font-size: 9pt; font-weight: 600; color: #666; text-transform: uppercase; }
  thead th:last-child { text-align: right; }
  tbody td { padding: 10px 12px; border-bottom: 1px solid #f0f0f0; font-size: 10pt; vertical-align: top; }
  tbody td:last-child { text-align: right; white-space: nowrap; }
  .totals { margin-left: auto; width: 260px; }
  .totals-row { display: flex; justify-content: space-between; padding: 6px 0; font-size: 10pt; }
  .totals-row.total { border-top: 2px solid #1a1a1a; margin-top: 8px; padding-top: 10px; font-size: 13pt; font-weight: 900; }
  .footer { margin-top: 48px; padding-top: 16px; border-top: 1px solid #e0e0e0; font-size: 8.5pt; color: #888; }
  .notes { margin-top: 24px; padding: 12px 16px; background: #f9f9f9; border-radius: 8px; font-size: 9.5pt; color: #444; }
</style>
</head>
<body>
  <div class="header">
    <div>
      <div class="company-name">${company?.name ?? 'Firma'}<span class="accent">.</span></div>
      ${company?.tagline ? `<div style="color:#888;font-size:9pt;margin-top:4px">${company.tagline}</div>` : ''}
      <div style="margin-top:12px;font-size:9pt;color:#555;line-height:1.6">
        ${[company?.street, `${company?.zip ?? ''} ${company?.city ?? ''}`.trim(), company?.phone, company?.email].filter(Boolean).join('<br>')}
      </div>
    </div>
    <div>
      <div class="doc-type">${title}</div>
      <div class="doc-number">Nr. ${doc.number}</div>
    </div>
  </div>

  <div class="meta">
    <div class="meta-block">
      <div class="meta-label">Kunde</div>
      <div class="meta-value">
        <strong>${custName}</strong><br>
        ${customer?.street ? customer.street + '<br>' : ''}
        ${customer?.zip || customer?.city ? `${customer?.zip ?? ''} ${customer?.city ?? ''}`.trim() : ''}
      </div>
    </div>
    <div class="meta-block">
      <div class="meta-label">Datum</div>
      <div class="meta-value">${fmtDate(doc.created_at)}</div>
    </div>
    <div class="meta-block">
      <div class="meta-label">${isInvoice ? 'Fällig am' : 'Gültig bis'}</div>
      <div class="meta-value">${fmtDate(isInvoice ? doc.due_date : doc.valid_until)}</div>
    </div>
    ${company?.iban && isInvoice ? `<div class="meta-block"><div class="meta-label">Bankverbindung</div><div class="meta-value">${company.bank ?? ''}<br>IBAN: ${company.iban}<br>${company.bic ? 'BIC: ' + company.bic : ''}</div></div>` : ''}
  </div>

  ${doc.title ? `<div style="font-size:14pt;font-weight:700;margin-bottom:20px">${doc.title}</div>` : ''}

  <table>
    <thead>
      <tr>
        <th style="width:40px">#</th>
        <th>Beschreibung</th>
        <th style="text-align:right">Menge</th>
        <th style="text-align:right">Einheit</th>
        <th style="text-align:right">Preis</th>
        ${discountPct > 0 || itemRows.some((i: any) => i.discount > 0) ? '<th style="text-align:right">Rabatt</th>' : ''}
        <th>Gesamt</th>
      </tr>
    </thead>
    <tbody>
      ${itemRows.map((it: any, idx: number) => `
        <tr>
          <td style="color:#999">${idx + 1}</td>
          <td>
            <div style="font-weight:600">${it.item_description ?? ''}</div>
            ${it.details ? `<div style="font-size:9pt;color:#888;margin-top:2px">${it.details}</div>` : ''}
          </td>
          <td style="text-align:right">${it.quantity}</td>
          <td style="text-align:right">${it.unit}</td>
          <td style="text-align:right">${fmt(it.unit_price ?? 0)}</td>
          ${discountPct > 0 || itemRows.some((i: any) => i.discount > 0) ? `<td style="text-align:right">${it.discount > 0 ? it.discount + '%' : '—'}</td>` : ''}
          <td style="font-weight:600">${fmt(it.subtotal)}</td>
        </tr>
      `).join('')}
    </tbody>
  </table>

  <div class="totals">
    <div class="totals-row"><span>Zwischensumme</span><span>${fmt(subtotalNet)}</span></div>
    ${discountPct > 0 ? `<div class="totals-row"><span>Rabatt (${discountPct}%)</span><span>- ${fmt(discountAmt)}</span></div>` : ''}
    <div class="totals-row"><span>Netto</span><span>${fmt(totalNet)}</span></div>
    <div class="totals-row"><span>MwSt. (${Math.round(vatRate * 100)}%)</span><span>${fmt(vatAmt)}</span></div>
    <div class="totals-row total"><span>Gesamt</span><span>${fmt(totalGross)}</span></div>
  </div>

  ${doc.notes ? `<div class="notes">${doc.notes}</div>` : ''}
  ${company?.default_notes ? `<div class="notes" style="margin-top:8px">${company.default_notes}</div>` : ''}

  <div class="footer">
    ${company?.footer_text ? company.footer_text : [
      company?.name,
      company?.tax_number ? 'St.-Nr.: ' + company.tax_number : null,
      company?.vat_id ? 'USt-IdNr.: ' + company.vat_id : null,
      company?.iban ? 'IBAN: ' + company.iban : null,
    ].filter(Boolean).join(' · ')}
  </div>
</body>
</html>`

  return new NextResponse(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'X-Doc-Number': doc.number,
    },
  })
}
