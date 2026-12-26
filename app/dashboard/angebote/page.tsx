import { createClient } from '@/lib/supabase/server'
import AngeboteClient from '@/components/AngeboteClient'

export default async function AngebotePage() {
  const supabase = await createClient()
  const [{ data: quotes }, { data: customers }, { data: sites }] = await Promise.all([
    supabase.from('quotes').select('*, quote_items(quantity, unit_price, discount, unit, item_description, details), customers(id, type_raw, company_name, first_name, last_name), construction_sites(id, name)').order('created_at', { ascending: false }),
    supabase.from('customers').select('id, type_raw, company_name, first_name, last_name').order('company_name'),
    supabase.from('construction_sites').select('id, name').order('name'),
  ])

  // Generate next quote number
  const existingNumbers = (quotes ?? []).map((q: any) => q.number).filter((n: string) => /^A-\d+$/.test(n))
  const maxNum = existingNumbers.reduce((max: number, n: string) => Math.max(max, parseInt(n.split('-')[1]||'0')), 0)
  const nextNumber = `A-${String(maxNum + 1).padStart(4, '0')}`

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-6 py-4 md:py-8">
      <AngeboteClient initialQuotes={quotes ?? []} customers={customers ?? []} sites={sites ?? []} nextNumber={nextNumber} />
    </div>
  )
}
