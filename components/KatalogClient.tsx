'use client'

import { useState, useTransition } from 'react'
import { createProduct, updateProduct, deleteProduct, createCategory, deleteCategory } from '@/app/dashboard/katalog/actions'

type Category = { id: string; name: string; icon: string }
type Product = { id: string; name: string; product_description: string; unit: string; price_per_unit: number; category_id: string | null; product_categories?: Category | null }

const UNITS = ['m²', 'm', 'Stk.', 'Std.', 'pauschal', 'L', 'kg', 'Tag']
const fmt = (n: number) => new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(n)

function ProductModal({ product, categories, onClose }: { product: Product | null; categories: Category[]; onClose: () => void }) {
  const isNew = !product
  const [form, setForm] = useState({
    name: product?.name ?? '', product_description: product?.product_description ?? '',
    unit: product?.unit ?? 'Stk.', price_per_unit: String(product?.price_per_unit ?? '0'),
    category_id: product?.category_id ?? '',
  })
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState('')
  const set = (k: keyof typeof form) => (v: string) => setForm(f => ({ ...f, [k]: v }))

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault(); setError('')
    startTransition(async () => {
      try {
        if (isNew) await createProduct(form as any)
        else await updateProduct(product!.id, form as any)
        onClose()
      } catch (err: any) { setError(err.message) }
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="w-full max-w-md rounded-3xl overflow-hidden" style={{ background: 'var(--surface)', border: '1px solid var(--stroke)' }}>
        <div className="flex items-center justify-between px-6 py-5 border-b" style={{ borderColor: 'var(--stroke)' }}>
          <h2 className="font-bold text-lg">{isNew ? 'Neues Produkt' : 'Produkt bearbeiten'}</h2>
          <button onClick={onClose} className="w-8 h-8 rounded-full flex items-center justify-center text-lg"
            style={{ background: 'var(--surface2)', color: 'var(--text2)' }}>×</button>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-5 flex flex-col gap-4">
          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text2)' }}>Name *</label>
            <input value={form.name} onChange={e => set('name')(e.target.value)} required placeholder="Fliesenarbeiten"
              className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
              style={{ background: 'var(--surface2)', border: '1px solid var(--stroke)', color: 'var(--text)' }} />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text2)' }}>Kategorie</label>
            <select value={form.category_id} onChange={e => set('category_id')(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
              style={{ background: 'var(--surface2)', border: '1px solid var(--stroke)', color: 'var(--text)' }}>
              <option value="">— Keine Kategorie —</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text2)' }}>Einheit</label>
              <select value={form.unit} onChange={e => set('unit')(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                style={{ background: 'var(--surface2)', border: '1px solid var(--stroke)', color: 'var(--text)' }}>
                {UNITS.map(u => <option key={u}>{u}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text2)' }}>Preis / Einheit (€)</label>
              <input type="number" min="0" step="0.01" value={form.price_per_unit} onChange={e => set('price_per_unit')(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                style={{ background: 'var(--surface2)', border: '1px solid var(--stroke)', color: 'var(--text)' }} />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text2)' }}>Beschreibung</label>
            <textarea value={form.product_description} onChange={e => set('product_description')(e.target.value)} rows={2}
              className="w-full px-3 py-2.5 rounded-xl text-sm outline-none resize-none"
              style={{ background: 'var(--surface2)', border: '1px solid var(--stroke)', color: 'var(--text)' }} />
          </div>
          {error && <p className="text-sm" style={{ color: '#ff453a' }}>{error}</p>}
          <div className="flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 py-3 rounded-xl text-sm font-semibold"
              style={{ background: 'var(--surface2)', color: 'var(--text2)' }}>Abbrechen</button>
            <button type="submit" disabled={isPending} className="flex-1 py-3 rounded-xl text-sm font-bold disabled:opacity-50"
              style={{ background: 'var(--accent)', color: '#000' }}>{isPending ? '…' : isNew ? 'Erstellen' : 'Speichern'}</button>
          </div>
        </form>
      </div>
    </div>
  )
}

function CategoryModal({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState('')
  const [icon, setIcon] = useState('📦')
  const [isPending, startTransition] = useTransition()
  const ICONS = ['📦', '🔨', '🪟', '🚿', '💡', '🎨', '🔧', '🏗', '🌿', '🔌']

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    startTransition(async () => { await createCategory({ name, icon }); onClose() })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="w-full max-w-sm rounded-3xl p-6" style={{ background: 'var(--surface)', border: '1px solid var(--stroke)' }}>
        <h2 className="font-bold text-lg mb-4">Neue Kategorie</h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text2)' }}>Name</label>
            <input value={name} onChange={e => setName(e.target.value)} required placeholder="Fliesenleger"
              className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
              style={{ background: 'var(--surface2)', border: '1px solid var(--stroke)', color: 'var(--text)' }} />
          </div>
          <div>
            <label className="block text-xs font-medium mb-2" style={{ color: 'var(--text2)' }}>Icon</label>
            <div className="flex flex-wrap gap-2">
              {ICONS.map(ic => (
                <button key={ic} type="button" onClick={() => setIcon(ic)}
                  className="w-10 h-10 rounded-xl text-lg flex items-center justify-center"
                  style={{ background: icon === ic ? 'var(--accent)' : 'var(--surface2)', border: `1px solid ${icon === ic ? 'var(--accent)' : 'var(--stroke)'}` }}>
                  {ic}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 py-3 rounded-xl text-sm font-semibold"
              style={{ background: 'var(--surface2)', color: 'var(--text2)' }}>Abbrechen</button>
            <button type="submit" disabled={isPending} className="flex-1 py-3 rounded-xl text-sm font-bold disabled:opacity-50"
              style={{ background: 'var(--accent)', color: '#000' }}>{isPending ? '…' : 'Erstellen'}</button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function KatalogClient({ initialProducts, categories }: { initialProducts: Product[]; categories: Category[] }) {
  const [editProduct, setEditProduct] = useState<Product | null | 'new'>('new' as any)
  const [modalOpen, setModalOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<Product | null>(null)
  const [showCatModal, setShowCatModal] = useState(false)
  const [, startTransition] = useTransition()

  const grouped = categories.map(cat => ({
    cat,
    products: initialProducts.filter(p => p.category_id === cat.id),
  }))
  const uncategorized = initialProducts.filter(p => !p.category_id)

  function renderProduct(p: Product) {
    return (
      <div key={p.id} className="flex items-center justify-between px-5 py-3.5 border-b last:border-0"
        style={{ borderColor: 'var(--stroke)' }}>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold">{p.name}</p>
          {p.product_description && <p className="text-xs truncate" style={{ color: 'var(--text3)' }}>{p.product_description}</p>}
        </div>
        <div className="flex items-center gap-3 flex-shrink-0">
          <span className="text-sm font-mono font-semibold" style={{ color: 'var(--accent)' }}>{fmt(p.price_per_unit)} / {p.unit}</span>
          <button onClick={() => { setEditTarget(p); setModalOpen(true) }}
            className="px-3 py-1.5 rounded-lg text-xs" style={{ background: 'var(--surface2)', color: 'var(--text2)' }}>Bearbeiten</button>
          <button onClick={() => startTransition(async () => { await deleteProduct(p.id) })}
            className="px-3 py-1.5 rounded-lg text-xs" style={{ background: 'rgba(255,69,58,0.1)', color: '#ff453a' }}>✕</button>
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="mb-6 flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-black tracking-tighter">Produktkatalog</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text3)' }}>{initialProducts.length} Produkte · {categories.length} Kategorien</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowCatModal(true)}
            className="px-4 py-2.5 rounded-xl text-sm font-semibold"
            style={{ background: 'var(--surface)', border: '1px solid var(--stroke)', color: 'var(--text)' }}>
            + Kategorie
          </button>
          <button onClick={() => { setEditTarget(null); setModalOpen(true) }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold hover:scale-[1.03] transition-all"
            style={{ background: 'var(--accent)', color: '#000' }}>
            <span className="text-lg leading-none">+</span> Neues Produkt
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {grouped.map(({ cat, products }) => (
          <div key={cat.id} className="rounded-2xl overflow-hidden" style={{ background: 'var(--surface)', border: '1px solid var(--stroke)' }}>
            <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: 'var(--stroke)' }}>
              <h2 className="font-bold">{cat.icon} {cat.name}</h2>
              <div className="flex items-center gap-3">
                <span className="text-xs" style={{ color: 'var(--text3)' }}>{products.length} Produkte</span>
                <button onClick={() => startTransition(async () => { await deleteCategory(cat.id) })}
                  className="text-xs px-2 py-1 rounded-lg" style={{ background: 'rgba(255,69,58,0.1)', color: '#ff453a' }}>Löschen</button>
              </div>
            </div>
            {products.length === 0
              ? <p className="px-5 py-6 text-sm text-center" style={{ color: 'var(--text3)' }}>Noch keine Produkte in dieser Kategorie</p>
              : products.map(renderProduct)
            }
          </div>
        ))}

        {uncategorized.length > 0 && (
          <div className="rounded-2xl overflow-hidden" style={{ background: 'var(--surface)', border: '1px solid var(--stroke)' }}>
            <div className="px-5 py-4 border-b" style={{ borderColor: 'var(--stroke)' }}>
              <h2 className="font-bold">📦 Ohne Kategorie</h2>
            </div>
            {uncategorized.map(renderProduct)}
          </div>
        )}

        {initialProducts.length === 0 && categories.length === 0 && (
          <div className="text-center py-16" style={{ color: 'var(--text3)' }}>
            <p className="text-4xl mb-3">📦</p>
            <p className="font-semibold">Noch keine Produkte</p>
            <p className="text-sm mt-1">Erstelle Kategorien und Produkte für deinen Katalog</p>
          </div>
        )}
      </div>

      {modalOpen && <ProductModal product={editTarget} categories={categories} onClose={() => { setModalOpen(false); setEditTarget(null) }} />}
      {showCatModal && <CategoryModal onClose={() => setShowCatModal(false)} />}
    </>
  )
}
