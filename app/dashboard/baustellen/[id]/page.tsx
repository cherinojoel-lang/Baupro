import { createClient } from '@/lib/supabase/server'
import SiteDetailClient from '@/components/SiteDetailClient'
import { notFound } from 'next/navigation'

export default async function SiteDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const [{ data: site }, { data: rooms }, { data: photos }] = await Promise.all([
    supabase.from('construction_sites').select('*, customers(id, type_raw, company_name, first_name, last_name)').eq('id', id).single(),
    supabase.from('rooms').select('*').eq('site_id', id).order('sort_order'),
    supabase.from('site_photos').select('*').eq('site_id', id).order('taken_at', { ascending: false }),
  ])
  if (!site) notFound()

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <SiteDetailClient site={site as any} initialRooms={rooms ?? []} initialPhotos={photos ?? []} />
    </div>
  )
}
