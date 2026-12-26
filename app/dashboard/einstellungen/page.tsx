import { createClient } from '@/lib/supabase/server'
import EinstellungenClient from '@/components/EinstellungenClient'
import InviteCodeCard from '@/components/InviteCodeCard'

export default async function EinstellungenPage() {
  const supabase = await createClient()
  const { data: company } = await supabase.from('companies').select('*').single()

  return (
    <div className="max-w-3xl mx-auto px-6 py-8 flex flex-col gap-6">
      {company
        ? <EinstellungenClient company={company as any} />
        : <p style={{ color: 'var(--text3)' }}>Keine Firmendaten gefunden.</p>
      }
      <InviteCodeCard initialCode={(company as any)?.invite_code ?? null} />
    </div>
  )
}
