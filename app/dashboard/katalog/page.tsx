import { createClient } from '@/lib/supabase/server'
import KatalogClient from '@/components/KatalogClient'

export default async function KatalogPage() {
  const supabase = await createClient()
  const [{ data: products }, { data: categories }] = await Promise.all([
    supabase.from('products').select('*, product_categories(id, name, icon)').order('name'),
    supabase.from('product_categories').select('*').order('name'),
  ])

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-6 py-4 md:py-8">
      <KatalogClient initialProducts={products ?? []} categories={categories ?? []} />
    </div>
  )
}
