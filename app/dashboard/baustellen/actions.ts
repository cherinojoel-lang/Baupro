'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function createSite(data: Record<string, string>) {
  const supabase = await createClient()
  const { data: _authData } = await supabase.auth.getUser(); const user = _authData?.user
  if (!user) throw new Error('Nicht angemeldet')
  const { data: company } = await supabase.from('companies').select('id').single()
  if (!company) throw new Error('Kein Unternehmen gefunden')

  const { error } = await supabase.from('construction_sites').insert({
    company_id: company.id,
    customer_id: data.customer_id || null,
    name: data.name || '',
    site_description: data.site_description || '',
    street: data.street || '',
    zip: data.zip || '',
    city: data.city || '',
    status_raw: data.status_raw || 'Anfrage',
    notes: data.notes || '',
    start_date: data.start_date || null,
    end_date: data.end_date || null,
  })
  if (error) throw new Error(error.message)
  revalidatePath('/dashboard/baustellen')
}

export async function updateSite(id: string, data: Record<string, string>) {
  const supabase = await createClient()
  const { data: _authData } = await supabase.auth.getUser(); const user = _authData?.user
  if (!user) throw new Error('Nicht angemeldet')

  const { error } = await supabase.from('construction_sites').update({
    customer_id: data.customer_id || null,
    name: data.name || '',
    site_description: data.site_description || '',
    street: data.street || '',
    zip: data.zip || '',
    city: data.city || '',
    status_raw: data.status_raw || 'Anfrage',
    notes: data.notes || '',
    start_date: data.start_date || null,
    end_date: data.end_date || null,
    updated_at: new Date().toISOString(),
  }).eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/dashboard/baustellen')
}

export async function deleteSite(id: string) {
  const supabase = await createClient()
  const { data: _authData } = await supabase.auth.getUser(); const user = _authData?.user
  if (!user) throw new Error('Nicht angemeldet')

  const { error } = await supabase.from('construction_sites').delete().eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/dashboard/baustellen')
}
