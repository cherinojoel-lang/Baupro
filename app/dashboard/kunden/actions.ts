'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function createCustomer(data: Record<string, string>) {
  const supabase = await createClient()
  const { data: _authData } = await supabase.auth.getUser(); const user = _authData?.user
  if (!user) throw new Error('Nicht angemeldet')
  const { data: company } = await supabase.from('companies').select('id').single()
  if (!company) throw new Error('Kein Unternehmen gefunden')

  const { error } = await supabase.from('customers').insert({
    company_id: company.id,
    type_raw: data.type_raw || 'Firma',
    company_name: data.company_name || '',
    first_name: data.first_name || '',
    last_name: data.last_name || '',
    street: data.street || '',
    zip: data.zip || '',
    city: data.city || '',
    country: data.country || 'Deutschland',
    phone: data.phone || '',
    mobile: data.mobile || '',
    email: data.email || '',
    website: data.website || '',
    tax_number: data.tax_number || '',
    vat_id: data.vat_id || '',
    notes: data.notes || '',
    is_active: true,
  })
  if (error) throw new Error(error.message)
  revalidatePath('/dashboard/kunden')
}

export async function updateCustomer(id: string, data: Record<string, string>) {
  const supabase = await createClient()
  const { data: _authData } = await supabase.auth.getUser(); const user = _authData?.user
  if (!user) throw new Error('Nicht angemeldet')

  const { error } = await supabase.from('customers').update({
    type_raw: data.type_raw || 'Firma',
    company_name: data.company_name || '',
    first_name: data.first_name || '',
    last_name: data.last_name || '',
    street: data.street || '',
    zip: data.zip || '',
    city: data.city || '',
    country: data.country || 'Deutschland',
    phone: data.phone || '',
    mobile: data.mobile || '',
    email: data.email || '',
    website: data.website || '',
    tax_number: data.tax_number || '',
    vat_id: data.vat_id || '',
    notes: data.notes || '',
    updated_at: new Date().toISOString(),
  }).eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/dashboard/kunden')
}

export async function deleteCustomer(id: string) {
  const supabase = await createClient()
  const { data: _authData } = await supabase.auth.getUser(); const user = _authData?.user
  if (!user) throw new Error('Nicht angemeldet')

  const { error } = await supabase.from('customers').delete().eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/dashboard/kunden')
}
