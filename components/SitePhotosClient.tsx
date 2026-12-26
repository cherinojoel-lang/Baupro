'use client'

import { useState, useTransition } from 'react'
import { createClient } from '@/lib/supabase/client'

type Photo = { id: string; storage_path: string; type_raw: string; caption: string; taken_at: string }
const PHOTO_TYPES = ['Vorher', 'Nachher', 'Während', 'Sonstiges']
const TYPE_COLOR: Record<string, string> = { Vorher: '#ff9f0a', Nachher: '#30d158', Während: '#3b9eff', Sonstiges: '#606060' }

export default function SitePhotosClient({ siteId, initialPhotos }: { siteId: string; initialPhotos: Photo[] }) {
  const [photos, setPhotos] = useState<Photo[]>(initialPhotos)
  const [uploading, setUploading] = useState(false)
  const [type, setType] = useState('Vorher')
  const [caption, setCaption] = useState('')
  const [, startTransition] = useTransition()
  const supabase = createClient()

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const path = `site-photos/${siteId}/${Date.now()}-${file.name}`
      const { error: upErr } = await supabase.storage.from('site-photos').upload(path, file)
      if (upErr) throw upErr

      const { error: dbErr, data } = await supabase.from('site_photos').insert({
        site_id: siteId,
        type_raw: type,
        caption,
        storage_path: path,
        taken_at: new Date().toISOString(),
      }).select().single()
      if (dbErr) throw dbErr
      setPhotos(p => [data as Photo, ...p])
      setCaption('')
    } catch (err: any) {
      alert('Fehler beim Upload: ' + err.message)
    } finally { setUploading(false) }
    e.target.value = ''
  }

  async function handleDelete(photo: Photo) {
    await supabase.storage.from('site-photos').remove([photo.storage_path])
    await supabase.from('site_photos').delete().eq('id', photo.id)
    setPhotos(p => p.filter(x => x.id !== photo.id))
  }

  function getUrl(path: string) {
    return supabase.storage.from('site-photos').getPublicUrl(path).data.publicUrl
  }

  const grouped = PHOTO_TYPES.map(t => ({ type: t, photos: photos.filter(p => p.type_raw === t) })).filter(g => g.photos.length > 0)

  return (
    <div className="mt-6">
      <div className="rounded-2xl overflow-hidden" style={{ background: 'var(--surface)', border: '1px solid var(--stroke)' }}>
        <div className="px-5 py-4 border-b" style={{ borderColor: 'var(--stroke)' }}>
          <h3 className="font-bold">Fotos</h3>
        </div>
        <div className="p-5">
          {/* Upload area */}
          <div className="flex gap-3 flex-wrap mb-5 p-4 rounded-xl" style={{ background: 'var(--surface2)', border: '1px dashed var(--stroke)' }}>
            <div className="flex gap-2">
              {PHOTO_TYPES.map(t => (
                <button key={t} type="button" onClick={() => setType(t)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold"
                  style={{
                    background: type === t ? TYPE_COLOR[t] + '22' : 'transparent',
                    border: `1px solid ${type === t ? TYPE_COLOR[t] : 'var(--stroke)'}`,
                    color: type === t ? TYPE_COLOR[t] : 'var(--text3)',
                  }}>{t}</button>
              ))}
            </div>
            <input value={caption} onChange={e => setCaption(e.target.value)} placeholder="Beschriftung (optional)"
              className="flex-1 min-w-32 px-3 py-1.5 rounded-xl text-sm outline-none"
              style={{ background: 'var(--background)', border: '1px solid var(--stroke)', color: 'var(--text)' }} />
            <label className="px-4 py-1.5 rounded-xl text-sm font-semibold cursor-pointer"
              style={{ background: 'var(--accent)', color: '#000' }}>
              {uploading ? '…' : '📷 Foto wählen'}
              <input type="file" accept="image/*" onChange={handleUpload} disabled={uploading} className="hidden" />
            </label>
          </div>

          {/* Photo grid */}
          {photos.length === 0
            ? <p className="text-center text-sm py-8" style={{ color: 'var(--text3)' }}>Noch keine Fotos</p>
            : grouped.map(({ type: t, photos: ps }) => (
                <div key={t} className="mb-4">
                  <p className="text-xs font-semibold mb-2" style={{ color: TYPE_COLOR[t] }}>{t.toUpperCase()}</p>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {ps.map(photo => (
                      <div key={photo.id} className="relative group rounded-xl overflow-hidden aspect-square"
                        style={{ background: 'var(--surface2)' }}>
                        <img src={getUrl(photo.storage_path)} alt={photo.caption}
                          className="w-full h-full object-cover" />
                        {photo.caption && (
                          <div className="absolute bottom-0 left-0 right-0 px-2 py-1 text-xs truncate"
                            style={{ background: 'rgba(0,0,0,0.6)', color: '#fff' }}>{photo.caption}</div>
                        )}
                        <button onClick={() => handleDelete(photo)}
                          className="absolute top-1 right-1 w-6 h-6 rounded-full text-xs font-bold hidden group-hover:flex items-center justify-center"
                          style={{ background: '#ff453a', color: '#fff' }}>✕</button>
                      </div>
                    ))}
                  </div>
                </div>
              ))
          }
        </div>
      </div>
    </div>
  )
}
