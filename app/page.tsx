"use server"
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

export default async function Home() {
  const cookieStore = await cookies()
  const token = cookieStore.get?.('auth_token')?.value
  if (token) {
    // authenticated -> gallery
    redirect('/galery')
  }

  // Not authenticated: render a friendly landing page
  return (
    <main className="min-h-screen bg-gray-50 dark:bg-zinc-900 flex items-center justify-center">
      <div className="max-w-3xl mx-auto p-8 bg-white dark:bg-zinc-800 rounded shadow">
        <h1 className="text-3xl font-bold mb-2 text-zinc-900 dark:text-white">Selamat datang di Aplikasi Galeri</h1>
        <p className="text-zinc-600 dark:text-zinc-300 mb-6">Simpan dan bagikan foto favorit Anda. Masuk untuk mulai menambahkan galeri atau daftar akun baru.</p>
        <div className="flex gap-3">
          <a href="/login" className="bg-indigo-600 text-white px-4 py-2 rounded">Masuk</a>
          <a href="/register" className="border border-zinc-200 px-4 py-2 rounded text-zinc-700 dark:text-zinc-200">Daftar</a>
        </div>
      </div>
    </main>
  )
}
