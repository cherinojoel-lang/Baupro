import { createClient } from '@/lib/supabase/server'
import BaustellenClient from '@/components/BaustellenClient'

export default async function BaustellenPage() {
  const supabase = await createClient()
  const [{ data: sites }, { data: customers }] = await Promise.all([
    supabase.from('construction_sites').select('*, customers(id, type_raw, company_name, first_name, last_name)').order('created_at', { ascending: false }),
    supabase.from('customers').select('id, type_raw, company_name, first_name, last_name').order('company_name'),
  ])

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-6 py-4 md:py-8">
      <BaustellenClient initialSites={sites ?? []} customers={customers ?? []} />
    </div>
  )
}
