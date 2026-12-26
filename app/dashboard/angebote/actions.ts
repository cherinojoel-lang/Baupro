'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

type Item = { description: string; details: string; quantity: string; unit: string; unit_price: string; discount: string }

export async function createQuote(data: Record<string, string>, items: Item[]) {
  const supabase = await createClient()
  const { data: _authData } = await supabase.auth.getUser(); const user = _authData?.user
  if (!user) throw new Error('Nicht angemeldet')
  const { data: company } = await supabase.from('companies').select('id').single()
  if (!company) throw new Error('Kein Unternehmen gefunden')

  const { data: quote, error } = await supabase.from('quotes').insert({
    company_id: company.id,
    customer_id: data.customer_id || null,
    site_id: data.site_id || null,
    number: data.number,
    title: data.title || '',
    status_raw: 'Entwurf',
    valid_until: data.valid_until || new Date(Date.now() + 30 * 86400000).toISOString(),
    notes: data.notes || '',
    internal_notes: data.internal_notes || '',
    discount_percent: parseFloat(data.discount_percent || '0'),
  }).select('id').single()
  if (error) throw new Error(error.message)

  if (items.length > 0) {
    const rows = items.map((it, i) => ({
      quote_id: quote.id,
      position: i + 1,
      sort_order: i,
      item_description: it.description,
      details: it.details || '',
      quantity: parseFloat(it.quantity || '1'),
      unit: it.unit || 'Stk.',
      unit_price: parseFloat(it.unit_price || '0'),
      discount: parseFloat(it.discount || '0'),
    }))
    const { error: ie } = await supabase.from('quote_items').insert(rows)
    if (ie) throw new Error(ie.message)
  }
  revalidatePath('/dashboard/angebote')
}

export async function updateQuote(id: string, data: Record<string, string>, items: Item[]) {
  const supabase = await createClient()
  const { data: _authData } = await supabase.auth.getUser(); const user = _authData?.user
  if (!user) throw new Error('Nicht angemeldet')

  const { error } = await supabase.from('quotes').update({
    customer_id: data.customer_id || null,
    site_id: data.site_id || null,
    title: data.title || '',
    status_raw: data.status_raw,
    valid_until: data.valid_until,
    notes: data.notes || '',
    internal_notes: data.internal_notes || '',
    discount_percent: parseFloat(data.discount_percent || '0'),
    updated_at: new Date().toISOString(),
  }).eq('id', id)
  if (error) throw new Error(error.message)

  await supabase.from('quote_items').delete().eq('quote_id', id)
  if (items.length > 0) {
    const rows = items.map((it, i) => ({
      quote_id: id,
      position: i + 1,
      sort_order: i,
      item_description: it.description,
      details: it.details || '',
      quantity: parseFloat(it.quantity || '1'),
      unit: it.unit || 'Stk.',
      unit_price: parseFloat(it.unit_price || '0'),
      discount: parseFloat(it.discount || '0'),
    }))
    await supabase.from('quote_items').insert(rows)
  }
  revalidatePath('/dashboard/angebote')
}

export async function deleteQuote(id: string) {
  const supabase = await createClient()
  const { data: _authData } = await supabase.auth.getUser(); const user = _authData?.user
  if (!user) throw new Error('Nicht angemeldet')

  await supabase.from('quote_items').delete().eq('quote_id', id)
  const { error } = await supabase.from('quotes').delete().eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/dashboard/angebote')
}

export async function updateQuoteStatus(id: string, status: string) {
  const supabase = await createClient()
  const { data: _authData } = await supabase.auth.getUser(); const user = _authData?.user
  if (!user) throw new Error('Nicht angemeldet')

  const { error } = await supabase.from('quotes').update({ status_raw: status, updated_at: new Date().toISOString() }).eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/dashboard/angebote')
}

export async function convertToInvoice(quoteId: string) {
  const supabase = await createClient()
  const { data: _authData } = await supabase.auth.getUser(); const user = _authData?.user
  if (!user) throw new Error('Nicht angemeldet')
  const { data: company } = await supabase.from('companies').select('id, invoice_prefix, invoice_counter, vat_rate, payment_term_days').single()
  if (!company) throw new Error('Kein Unternehmen gefunden')

  const { data: quote } = await supabase.from('quotes').select('*, quote_items(*)').eq('id', quoteId).single()
  if (!quote) throw new Error('Angebot nicht gefunden')

  const year = new Date().getFullYear()
  const num = `${company.invoice_prefix}${year}-${String(company.invoice_counter).padStart(4, '0')}`
  const dueDate = new Date(Date.now() + (company.payment_term_days || 14) * 86400000).toISOString()

  const { data: invoice, error } = await supabase.from('invoices').insert({
    company_id: company.id,
    customer_id: quote.customer_id,
    site_id: quote.site_id,
    quote_id: quoteId,
    quote_number: quote.number,
    number: num,
    title: quote.title,
    status_raw: 'Entwurf',
    due_date: dueDate,
    payment_method: '',
    notes: quote.notes,
    internal_notes: quote.internal_notes,
    discount_percent: quote.discount_percent,
    vat_rate: company.vat_rate || 0.19,
  }).select('id').single()
  if (error) throw new Error(error.message)

  // Copy items
  const items = (quote.quote_items || []).map((it: any, i: number) => ({
    invoice_id: invoice.id,
    position: i + 1,
    sort_order: i,
    item_description: it.item_description,
    details: it.details || '',
    quantity: it.quantity,
    unit: it.unit,
    unit_price: it.unit_price,
    discount: it.discount,
  }))
  if (items.length > 0) await supabase.from('invoice_items').insert(items)

  // Update quote status + company counter
  await supabase.from('quotes').update({ status_raw: 'Berechnet' }).eq('id', quoteId)
  await supabase.from('companies').update({ invoice_counter: (company.invoice_counter || 0) + 1 }).eq('id', company.id)

  revalidatePath('/dashboard/angebote')
  revalidatePath('/dashboard/rechnungen')
  return invoice.id
}
