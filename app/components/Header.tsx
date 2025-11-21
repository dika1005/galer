"use client"
import React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function Header() {
  const router = useRouter()

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' })
    router.push('/login')
  }

  return (
    <header className="w-full border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/" className="text-lg font-bold text-zinc-900 dark:text-white">Galeri</Link>
          <Link href="/galery" className="text-sm text-zinc-600 dark:text-zinc-300">Browse</Link>
          <Link href="/galery/post" className="text-sm text-zinc-600 dark:text-zinc-300">Add</Link>
        </div>
        <div>
          <button onClick={logout} className="text-sm bg-indigo-600 text-white px-3 py-1 rounded">Logout</button>
        </div>
      </div>
    </header>
  )
}
