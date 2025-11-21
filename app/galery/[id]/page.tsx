"use client"
import React, { useEffect, useState, use } from 'react'
import { useRouter } from 'next/navigation'
import { GalleryItem } from '../../components/GalleryCard'
import Header from '../../components/Header'

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const resolvedParams = use(params)
  const [item, setItem] = useState<GalleryItem | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [description, setDescription] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [fullscreen, setFullscreen] = useState(false)

  useEffect(() => {
    setLoading(true)
    fetch(`/api/galery/getbyid/${resolvedParams.id}`)
      .then((r) => r.json())
      .then((json) => {
        if (json?.success) {
          setItem(json.data as GalleryItem)
          setName(json.data.name)
          setImageUrl(json.data.imageUrl)
          setDescription(json.data.description ?? '')
        } else setError('Not found')
      })
      .catch(() => setError('Failed to load'))
      .finally(() => setLoading(false))
  }, [resolvedParams.id])

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview)
    }
  }, [preview])

  async function submitUpdate(e: React.FormEvent) {
    e.preventDefault()
    try {
      // if user selected a file, convert to data URL and send that
      let sendImage = imageUrl
      if (file) {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = () => resolve(reader.result as string)
          reader.onerror = reject
          reader.readAsDataURL(file)
        })
        sendImage = dataUrl
      }

      const res = await fetch(`/api/galery/update/${resolvedParams.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl: sendImage, name, description }),
        credentials: 'include',
      })
      const json = await res.json()
      if (!json?.success) throw new Error(json?.error?.message || 'Failed')
      setItem(json.data)
      setEditing(false)
    } catch (err: any) {
      setError(err.message ?? 'Failed to update')
    }
  }

  async function doDelete() {
    if (!confirm('Hapus foto ini?')) return
    try {
      const res = await fetch(`/api/galery/delete/${resolvedParams.id}`, { method: 'DELETE', credentials: 'include' })
      const json = await res.json()
      if (!json?.success) throw new Error(json?.error?.message || 'Failed')
      router.push('/galery')
    } catch (err: any) {
      setError(err.message ?? 'Failed to delete')
    }
  }

  if (loading) return <main className="p-6">Loading...</main>
  if (error) return <main className="p-6"><div className="text-red-500">{error}</div></main>

  if (!item) return <main className="p-6">Not found</main>

  return (
    <main className="min-h-screen bg-gray-50 dark:bg-zinc-900">
      <Header />
      <div className="max-w-5xl mx-auto p-6">
        <h1 className="text-2xl font-bold mb-4 text-zinc-900 dark:text-white">{item.name}</h1>
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="lg:w-1/2">
            <div className="rounded-lg overflow-hidden shadow-sm bg-white dark:bg-zinc-800 cursor-pointer" onClick={() => setFullscreen(true)}>
              <div className="h-80 bg-cover bg-center" style={{ backgroundImage: `url(${item.imageUrl})` }} />
            </div>
          </div>
          <div className="flex-1">
            <p className="text-zinc-700 dark:text-zinc-300">{item.description}</p>
            <small className="text-zinc-400 block mt-2">{new Date(item.createdAt).toLocaleString()}</small>
            <div className="mt-4">
              <button onClick={() => setEditing((s)=>!s)} className="mr-2 bg-indigo-600 text-white px-3 py-1 rounded">Edit</button>
              <button onClick={doDelete} className="bg-red-600 text-white px-3 py-1 rounded">Delete</button>
            </div>

            {editing && (
              <form onSubmit={submitUpdate} className="mt-4 p-4 bg-white dark:bg-zinc-800 rounded shadow">
                <label className="block text-sm mb-1">Pilih Foto</label>
                <input type="file" accept="image/*" onChange={(e) => {
                  const f = e.target.files?.[0] ?? null
                  setFile(f)
                  if (f) {
                    setPreview(URL.createObjectURL(f))
                    setImageUrl('')
                  } else {
                    setPreview(null)
                  }
                }} className="w-full mb-2" />

                {preview ? (
                  <div className="mb-2 w-40 h-40 rounded overflow-hidden border">
                    <img src={preview} alt="preview" className="w-full h-full object-cover" />
                  </div>
                ) : (
                  <div className="mb-2 w-40 h-40 rounded overflow-hidden border">
                    <img src={item.imageUrl} alt="current" className="w-full h-full object-cover" />
                  </div>
                )}

                <label className="block text-sm">Nama</label>
                <input value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded border px-3 py-2 bg-white dark:bg-zinc-700 mb-2" />
                <label className="block text-sm">Keterangan</label>
                <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="w-full rounded border px-3 py-2 bg-white dark:bg-zinc-700 mb-2" />
                <div>
                  <button type="submit" className="bg-indigo-600 text-white px-3 py-1 rounded">Simpan</button>
                  <button type="button" onClick={() => setEditing(false)} className="ml-2">Batal</button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>

      {fullscreen && (
        <div 
          className="fixed inset-0 z-50 bg-black bg-opacity-95 flex items-center justify-center p-4"
          onClick={() => setFullscreen(false)}
        >
          <div className="relative max-w-7xl max-h-full">
            <button 
              onClick={() => setFullscreen(false)}
              className="absolute top-4 right-4 bg-white bg-opacity-20 hover:bg-opacity-30 text-white rounded-full w-10 h-10 flex items-center justify-center text-2xl"
            >
              ×
            </button>
            <img 
              src={item.imageUrl} 
              alt={item.name}
              className="max-w-full max-h-[90vh] object-contain"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      )}
    </main>
  )
}
