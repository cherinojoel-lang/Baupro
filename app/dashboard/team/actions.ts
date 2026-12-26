'use server'

import { createClient } from '@/lib/supabase/server'
import { createClient as createAdminClient } from '@supabase/supabase-js'
import { revalidatePath } from 'next/cache'

function getAdmin() {
  return createAdminClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  )
}

async function getAdminAndCompany() {
  const supabase = await createClient()
  const { data: authData } = await supabase.auth.getUser()
  if (!authData?.user) throw new Error('Nicht angemeldet')

  const admin = getAdmin()
  const { data: me } = await admin
    .from('profiles')
    .select('company_id, role')
    .eq('id', authData.user.id)
    .single()

  if (!me?.company_id) throw new Error('Kein Unternehmen gefunden')
  if (me.role !== 'admin') throw new Error('Keine Berechtigung')

  return { admin, companyId: me.company_id, userId: authData.user.id }
}

export async function removeMember(profileId: string) {
  const { admin, companyId } = await getAdminAndCompany()
  const { error } = await admin.from('profiles').update({ company_id: null, role: 'employee' }).eq('id', profileId).eq('company_id', companyId)
  if (error) throw new Error(error.message)
  revalidatePath('/dashboard/team')
}

export async function changeRole(profileId: string, newRole: string) {
  const { admin, companyId } = await getAdminAndCompany()
  const { error } = await admin.from('profiles').update({ role: newRole }).eq('id', profileId).eq('company_id', companyId)
  if (error) throw new Error(error.message)
  revalidatePath('/dashboard/team')
}

export async function regenerateInviteCode() {
  const { admin, companyId } = await getAdminAndCompany()
  const code = crypto.randomUUID().split('-')[0].toUpperCase()
  const { error } = await admin.from('companies').update({ invite_code: code }).eq('id', companyId)
  if (error) throw new Error(error.message)
  revalidatePath('/dashboard/team')
  revalidatePath('/dashboard/einstellungen')
  return code
}

export async function joinWithCode(code: string) {
  const supabase = await createClient()
  const { data: authData } = await supabase.auth.getUser()
  if (!authData?.user) throw new Error('Nicht angemeldet')

  const admin = getAdmin()
  const { data: company, error } = await admin
    .from('companies')
    .select('id')
    .ilike('invite_code', code.trim())
    .single()
  if (error || !company) throw new Error('Ungültiger Einladungscode')

  const { error: upErr } = await admin
    .from('profiles')
    .update({ company_id: company.id, role: 'employee' })
    .eq('id', authData.user.id)
  if (upErr) throw new Error(upErr.message)

  revalidatePath('/dashboard')
}
