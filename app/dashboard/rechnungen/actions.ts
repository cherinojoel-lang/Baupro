'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

type Item = { description: string; details: string; quantity: string; unit: string; unit_price: string; discount: string }

export async function createInvoice(data: Record<string, string>, items: Item[]) {
  const supabase = await createClient()
  const { data: _authData } = await supabase.auth.getUser(); const user = _authData?.user
  if (!user) throw new Error('Nicht angemeldet')
  const { data: company } = await supabase.from('companies').select('id').single()
  if (!company) throw new Error('Kein Unternehmen gefunden')

  const { data: invoice, error } = await supabase.from('invoices').insert({
    company_id: company.id,
    customer_id: data.customer_id || null,
    site_id: data.site_id || null,
    number: data.number,
    title: data.title || '',
    status_raw: 'Entwurf',
    due_date: data.due_date,
    payment_method: data.payment_method || '',
    notes: data.notes || '',
    internal_notes: data.internal_notes || '',
    discount_percent: parseFloat(data.discount_percent || '0'),
    vat_rate: parseFloat(data.vat_rate || '0.19'),
    quote_number: data.quote_number || '',
  }).select('id').single()
  if (error) throw new Error(error.message)

  if (items.length > 0) {
    const rows = items.map((it, i) => ({
      invoice_id: invoice.id,
      position: i + 1,
      sort_order: i,
      item_description: it.description,
      details: it.details || '',
      quantity: parseFloat(it.quantity || '1'),
      unit: it.unit || 'Stk.',
      unit_price: parseFloat(it.unit_price || '0'),
      discount: parseFloat(it.discount || '0'),
    }))
    const { error: ie } = await supabase.from('invoice_items').insert(rows)
    if (ie) throw new Error(ie.message)
  }
  revalidatePath('/dashboard/rechnungen')
}

export async function updateInvoice(id: string, data: Record<string, string>, items: Item[]) {
  const supabase = await createClient()
  const { data: _authData } = await supabase.auth.getUser(); const user = _authData?.user
  if (!user) throw new Error('Nicht angemeldet')

  const { error } = await supabase.from('invoices').update({
    customer_id: data.customer_id || null,
    site_id: data.site_id || null,
    title: data.title || '',
    status_raw: data.status_raw,
    due_date: data.due_date,
    payment_method: data.payment_method || '',
    notes: data.notes || '',
    internal_notes: data.internal_notes || '',
    discount_percent: parseFloat(data.discount_percent || '0'),
    vat_rate: parseFloat(data.vat_rate || '0.19'),
    updated_at: new Date().toISOString(),
  }).eq('id', id)
  if (error) throw new Error(error.message)

  await supabase.from('invoice_items').delete().eq('invoice_id', id)
  if (items.length > 0) {
    const rows = items.map((it, i) => ({
      invoice_id: id,
      position: i + 1,
      sort_order: i,
      item_description: it.description,
      details: it.details || '',
      quantity: parseFloat(it.quantity || '1'),
      unit: it.unit || 'Stk.',
      unit_price: parseFloat(it.unit_price || '0'),
      discount: parseFloat(it.discount || '0'),
    }))
    await supabase.from('invoice_items').insert(rows)
  }
  revalidatePath('/dashboard/rechnungen')
}

export async function deleteInvoice(id: string) {
  const supabase = await createClient()
  const { data: _authData } = await supabase.auth.getUser(); const user = _authData?.user
  if (!user) throw new Error('Nicht angemeldet')

  await supabase.from('invoice_items').delete().eq('invoice_id', id)
  const { error } = await supabase.from('invoices').delete().eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/dashboard/rechnungen')
}
