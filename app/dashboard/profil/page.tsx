import { createClient } from '@/lib/supabase/server'
import { createClient as createAdminClient } from '@supabase/supabase-js'
import ProfilClient from '@/components/ProfilClient'

function getAdmin() {
  return createAdminClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  )
}

export default async function ProfilPage() {
  const supabase = await createClient()
  const { data } = await supabase.auth.getUser()
  if (!data?.user) return null

  const admin = getAdmin()
  const { data: profile } = await admin
    .from('profiles')
    .select('first_name, last_name, role')
    .eq('id', data.user.id)
    .maybeSingle()

  return (
    <div className="max-w-xl mx-auto px-6 py-8">
      <ProfilClient
        email={data.user.email ?? ''}
        firstName={profile?.first_name ?? ''}
        lastName={profile?.last_name ?? ''}
        role={profile?.role ?? ''}
      />
    </div>
  )
}
