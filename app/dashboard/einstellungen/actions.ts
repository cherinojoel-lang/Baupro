'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function updateCompany(data: Record<string, string | number>) {
  const supabase = await createClient()
  const { data: _authData } = await supabase.auth.getUser(); const user = _authData?.user
  if (!user) throw new Error('Nicht angemeldet')

  const { error } = await supabase.from('companies').update({
    name: data.name,
    tagline: data.tagline,
    street: data.street,
    zip: data.zip,
    city: data.city,
    country: data.country,
    phone: data.phone,
    email: data.email,
    website: data.website,
    tax_number: data.tax_number,
    vat_id: data.vat_id,
    iban: data.iban,
    bic: data.bic,
    bank: data.bank,
    vat_rate: parseFloat(String(data.vat_rate || '0.19')),
    quote_prefix: data.quote_prefix,
    invoice_prefix: data.invoice_prefix,
    payment_term_days: parseInt(String(data.payment_term_days || '14')),
    quote_valid_days: parseInt(String(data.quote_valid_days || '30')),
    default_notes: data.default_notes,
    footer_text: data.footer_text,
  }).eq('user_id', user.id)
  if (error) throw new Error(error.message)
  revalidatePath('/dashboard/einstellungen')
  revalidatePath('/dashboard')
}

export async function updateLogoUrl(url: string) {
  const supabase = await createClient()
  const { data: _authData } = await supabase.auth.getUser(); const user = _authData?.user
  if (!user) throw new Error('Nicht angemeldet')
  const { error } = await supabase.from('companies').update({ logo_url: url }).eq('user_id', user.id)
  if (error) throw new Error(error.message)
  revalidatePath('/dashboard/einstellungen')
}
