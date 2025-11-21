"use client"
import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Header from '../../components/Header'

export default function Page() {
  const router = useRouter()
  const [imageUrl, setImageUrl] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview)
    }
  }, [preview])
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function fileToDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => {
        const result = reader.result as string
        resolve(result)
      }
      reader.onerror = reject
      reader.readAsDataURL(file)
    })
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      if (!file) {
        setError('Silakan pilih file foto lokal terlebih dahulu')
        setLoading(false)
        return
      }

      const sendImage = await fileToDataUrl(file)

      const res = await fetch('/api/galery/post', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl: sendImage, name, description }),
        credentials: 'include',
      })
      const json = await res.json()
      if (!json?.success) throw new Error(json?.error?.message || 'Failed')
      // navigate to gallery
      router.push('/galery')
    } catch (err: any) {
      setError(err.message ?? 'Failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 dark:bg-zinc-900">
      <Header />
      <div className="max-w-3xl mx-auto p-6">
        <h1 className="text-2xl font-bold mb-4 text-zinc-900 dark:text-white">Tambah Foto</h1>
        <form onSubmit={submit} className="space-y-4 bg-white dark:bg-zinc-800 p-6 rounded shadow">
          <div>
            <label className="block text-sm mb-1">Pilih Foto</label>
            <input type="file" accept="image/*" onChange={(e) => {
              const f = e.target.files?.[0] ?? null
              setFile(f)
              if (f) {
                setPreview(URL.createObjectURL(f))
                // clear imageUrl text field fallback
                setImageUrl('')
              } else {
                setPreview(null)
              }
            }} className="w-full" />

            {preview && (
              <div className="mt-3">
                <div className="w-40 h-40 rounded overflow-hidden border">
                  <img src={preview} alt="preview" className="w-full h-full object-cover" />
                </div>
              </div>
            )}
          </div>
          <div>
            <label className="block text-sm mb-1">Nama</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded border px-3 py-2 bg-white dark:bg-zinc-700" />
          </div>
          <div>
            <label className="block text-sm mb-1">Keterangan</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="w-full rounded border px-3 py-2 bg-white dark:bg-zinc-700" />
          </div>
          {error && <div className="text-red-500">{error}</div>}
          <div>
            <button type="submit" disabled={loading} className="bg-indigo-600 text-white px-4 py-2 rounded">{loading ? 'Menyimpan...' : 'Simpan'}</button>
          </div>
        </form>
      </div>
    </main>
  )
}
