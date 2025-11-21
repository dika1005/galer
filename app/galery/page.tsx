"use client"
import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import GalleryCard, { GalleryItem } from '../components/GalleryCard'
import Header from '../components/Header'

export default function Page() {
  const [items, setItems] = useState<GalleryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)
    fetch('/api/galery/get')
      .then((r) => r.json())
      .then((json) => {
        if (json?.success) setItems(json.data as GalleryItem[])
        else setError('Failed to load')
      })
      .catch(() => setError('Failed to load'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <main className="min-h-screen bg-gray-50 dark:bg-zinc-900">
      <Header />
      <div className="max-w-5xl mx-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">Galeri</h1>
          <Link href="/galery/post"><button className="bg-indigo-600 text-white px-4 py-2 rounded">Tambah Foto</button></Link>
        </div>

        {loading && <div className="text-center py-20">Loading...</div>}
        {error && <div className="text-red-500">{error}</div>}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((it) => (
            <GalleryCard key={it.id} item={it} />
          ))}
        </div>
      </div>
    </main>
  )
}
