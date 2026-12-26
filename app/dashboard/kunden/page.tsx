import { createClient } from '@/lib/supabase/server'
import KundenClient from '@/components/KundenClient'

export default async function KundenPage() {
  const supabase = await createClient()
  const { data: customers } = await supabase
    .from('customers')
    .select('*')
    .order('created_at', { ascending: false })

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-6 py-4 md:py-8">
      <KundenClient initialCustomers={customers ?? []} />
    </div>
  )
}
