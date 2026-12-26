'use server'

import { createClient } from '@/lib/supabase/server'
import { createClient as createAdminClient } from '@supabase/supabase-js'
import { redirect } from 'next/navigation'

function getAdmin() {
  return createAdminClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  )
}

export async function createCompany(name: string) {
  const supabase = await createClient()
  const { data } = await supabase.auth.getUser()
  if (!data?.user) throw new Error('Nicht angemeldet')

  const admin = getAdmin()
  const code = crypto.randomUUID().split('-')[0].toUpperCase()

  const { data: company, error } = await admin
    .from('companies')
    .insert({ name, invite_code: code })
    .select('id')
    .single()
  if (error) throw new Error(error.message)

  const { error: profileErr } = await admin
    .from('profiles')
    .update({ company_id: company.id, role: 'admin' })
    .eq('id', data.user.id)
  if (profileErr) throw new Error(profileErr.message)

  redirect('/dashboard')
}

export async function joinWithCode(code: string) {
  const supabase = await createClient()
  const { data } = await supabase.auth.getUser()
  if (!data?.user) throw new Error('Nicht angemeldet')

  const admin = getAdmin()
  const { data: company, error } = await admin
    .from('companies')
    .select('id')
    .ilike('invite_code', code.trim())
    .single()
  if (error || !company) throw new Error('Ungültiger Einladungscode')

  const { error: profileErr } = await admin
    .from('profiles')
    .update({ company_id: company.id, role: 'employee' })
    .eq('id', data.user.id)
  if (profileErr) throw new Error(profileErr.message)

  redirect('/dashboard')
}
