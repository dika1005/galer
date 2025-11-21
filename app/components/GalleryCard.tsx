"use client"
import React from 'react'
import Link from 'next/link'

export type GalleryItem = {
  id: number
  imageUrl: string
  name: string
  description?: string | null
  createdAt: string
}

export default function GalleryCard({ item }: { item: GalleryItem }) {
  return (
    <Link href={`/galery/${item.id}`} className="block group">
      <div className="rounded-lg overflow-hidden shadow-sm bg-white dark:bg-zinc-800 hover:shadow-lg transition-shadow">
        <div className="h-48 bg-gray-100 dark:bg-zinc-700 bg-cover bg-center" style={{ backgroundImage: `url(${item.imageUrl})` }} />
        <div className="p-4">
          <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50 group-hover:text-indigo-600">{item.name}</h3>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-300">{item.description ?? ''}</p>
          <div className="mt-3 text-xs text-zinc-400">{new Date(item.createdAt).toLocaleString()}</div>
        </div>
      </div>
    </Link>
  )
}
