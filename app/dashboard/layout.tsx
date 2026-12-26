import { createClient } from '@/lib/supabase/server'
import { createClient as createAdminClient } from '@supabase/supabase-js'
import { redirect } from 'next/navigation'
import Sidebar from '@/components/Sidebar'
import TopBar from '@/components/TopBar'
import { signOut } from './actions'

function getAdmin() {
  return createAdminClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  )
}

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()

  const { data, error: authError } = await supabase.auth.getUser()
  if (authError || !data?.user) redirect('/login')
  const user = data.user

  const admin = getAdmin()

  // Use admin client to bypass RLS
  const { data: profile } = await admin
    .from('profiles')
    .select('company_id')
    .eq('id', user.id)
    .maybeSingle()

  // Only redirect to /join if we're certain there's no company (not just a query failure)
  if (profile !== null && !profile?.company_id) redirect('/onboarding')

  const { data: company } = await supabase
    .from('companies')
    .select('name')
    .maybeSingle()

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--background)' }}>
      <Sidebar companyName={company?.name} />
      {/* md: marginLeft for sidebar, mobile: paddingBottom for bottom nav */}
      <div className="flex-1 flex flex-col md:ml-[68px] pb-[60px] md:pb-0">
        <TopBar companyName={company?.name} userEmail={user.email ?? ''} signOut={signOut} />
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
