"use client"
import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function RegisterPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name }),
        credentials: 'include',
      })
      const json = await res.json()
      if (!json?.success) throw new Error(json?.error?.message || 'Gagal registrasi')
      router.push('/galery')
    } catch (err: any) {
      setError(err.message ?? 'Gagal registrasi')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 dark:bg-zinc-900">
      <div className="max-w-md mx-auto mt-20 p-6 bg-white dark:bg-zinc-800 rounded shadow">
        <h1 className="text-2xl font-bold mb-1 text-zinc-900 dark:text-white">Buat akun baru</h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-300 mb-4">Daftarkan akun untuk mulai menambahkan foto ke galeri Anda.</p>
        <form onSubmit={submit} className="space-y-3">
          <div>
            <label className="block text-sm">Nama</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded border px-3 py-2 bg-white dark:bg-zinc-700" placeholder="Nama lengkap" />
          </div>
          <div>
            <label className="block text-sm">Email</label>
            <input value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded border px-3 py-2 bg-white dark:bg-zinc-700" placeholder="email@contoh.com" />
          </div>
          <div>
            <label className="block text-sm">Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded border px-3 py-2 bg-white dark:bg-zinc-700" />
          </div>
          {error && <div className="text-red-500 text-sm">{error}</div>}
          <div className="flex items-center justify-between">
            <button type="submit" disabled={loading} className="bg-indigo-600 text-white px-4 py-2 rounded">{loading ? 'Mendaftarkan...' : 'Daftar'}</button>
            <Link href="/login" className="text-sm text-zinc-600 dark:text-zinc-300">Sudah punya akun? Masuk</Link>
          </div>
        </form>
      </div>
    </main>
  )
}
