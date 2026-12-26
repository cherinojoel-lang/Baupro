import { createClient } from '@/lib/supabase/server'
import { createClient as createAdminClient } from '@supabase/supabase-js'
import TeamClient from '@/components/TeamClient'

function getAdmin() {
  return createAdminClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  )
}

export default async function TeamPage() {
  const supabase = await createClient()
  const { data: authData } = await supabase.auth.getUser()
  if (!authData?.user) return null

  const admin = getAdmin()

  // Get current user's profile + company
  const { data: me } = await admin
    .from('profiles')
    .select('company_id, role')
    .eq('id', authData.user.id)
    .single()

  if (!me?.company_id) return <p style={{ padding: 32, color: 'var(--text3)' }}>Kein Unternehmen gefunden.</p>

  // Get all members of the same company
  const { data: members } = await admin
    .from('profiles')
    .select('id, first_name, last_name, role, avatar_url')
    .eq('company_id', me.company_id)
    .order('role')

  // Get invite code
  const { data: company } = await admin
    .from('companies')
    .select('invite_code')
    .eq('id', me.company_id)
    .single()

  return (
    <div className="max-w-3xl mx-auto px-6 py-8">
      <TeamClient
        members={members ?? []}
        currentUserId={authData.user.id}
        currentUserRole={me.role ?? 'employee'}
        inviteCode={company?.invite_code ?? ''}
      />
    </div>
  )
}
