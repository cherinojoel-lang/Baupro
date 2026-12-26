'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function createProduct(data: Record<string, string>) {
  const supabase = await createClient()
  const { data: company } = await supabase.from('companies').select('id').single()
  if (!company) throw new Error('Kein Unternehmen gefunden')
  const { error } = await supabase.from('products').insert({
    company_id: company.id,
    category_id: data.category_id || null,
    name: data.name,
    product_description: data.product_description || '',
    unit: data.unit || 'Stk.',
    price_per_unit: parseFloat(data.price_per_unit || '0'),
    is_active: true,
  })
  if (error) throw new Error(error.message)
  revalidatePath('/dashboard/katalog')
}

export async function updateProduct(id: string, data: Record<string, string>) {
  const supabase = await createClient()
  const { error } = await supabase.from('products').update({
    category_id: data.category_id || null,
    name: data.name,
    product_description: data.product_description || '',
    unit: data.unit || 'Stk.',
    price_per_unit: parseFloat(data.price_per_unit || '0'),
  }).eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/dashboard/katalog')
}

export async function deleteProduct(id: string) {
  const supabase = await createClient()
  const { error } = await supabase.from('products').delete().eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/dashboard/katalog')
}

export async function createCategory(data: Record<string, string>) {
  const supabase = await createClient()
  const { data: company } = await supabase.from('companies').select('id').single()
  if (!company) throw new Error('Kein Unternehmen gefunden')
  const { error } = await supabase.from('product_categories').insert({
    company_id: company.id,
    name: data.name,
    icon: data.icon || '📦',
  })
  if (error) throw new Error(error.message)
  revalidatePath('/dashboard/katalog')
}

export async function deleteCategory(id: string) {
  const supabase = await createClient()
  const { error } = await supabase.from('product_categories').delete().eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/dashboard/katalog')
}
