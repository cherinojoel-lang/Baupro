'use server'

import { createClient as createAdminClient } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

function getAdmin() {
  return createAdminClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  )
}

export async function updateProfile(firstName: string, lastName: string) {
  const supabase = await createClient()
  const { data } = await supabase.auth.getUser()
  if (!data?.user) throw new Error('Nicht angemeldet')

  const admin = getAdmin()
  const { error } = await admin
    .from('profiles')
    .update({ first_name: firstName, last_name: lastName })
    .eq('id', data.user.id)
  if (error) throw new Error(error.message)
  revalidatePath('/dashboard/profil')
}
