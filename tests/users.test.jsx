import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../src/app/App.jsx'

const users = Array.from({ length: 7 }, (_, index) => ({
  id: index + 1,
  name: { firstname: 'Nama', lastname: `Pengguna ${index + 1}` },
  username: `pengguna${index + 1}`,
  email: `pengguna${index + 1}@example.com`,
  password: 'password-jangan-ditampilkan',
  phone: '000-000',
  address: { city: 'Kota Contoh', street: 'Jalan Contoh', number: 1, zipcode: '00000' },
}))

beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url) => {
      const path = new URL(url).pathname
      if (path === '/users') return new Response(JSON.stringify(users))
      if (path.startsWith('/users/')) {
        const id = Number(path.split('/').pop())
        return new Response(JSON.stringify(users.find((user) => user.id === id) || null))
      }
      return new Response('[]')
    }),
  )
})

describe('Halaman pengguna', () => {
  it('memblokir deep link detail sebelum login', async () => {
    window.history.replaceState({}, '', '/users/2')
    render(<App />)
    expect(await screen.findByRole('heading', { name: 'Masuk ke RUPA.' })).toBeInTheDocument()
    expect(fetch.mock.calls.some(([url]) => new URL(url).pathname.startsWith('/users'))).toBe(false)
  })

  it('memulihkan sesi, memuat daftar dengan token, dan membuka detail', async () => {
    const user = userEvent.setup()
    sessionStorage.setItem('rupa-market:token', 'demo-token')
    window.history.replaceState({}, '', '/users')
    render(<App />)
    await screen.findByText('pengguna1@example.com')
    expect(screen.getAllByRole('article')).toHaveLength(6)
    const call = fetch.mock.calls.find(([url]) => new URL(url).pathname === '/users')
    expect(call[1].headers.Authorization).toBe('Bearer demo-token')
    await user.click(screen.getByRole('button', { name: 'Berikutnya' }))
    expect(screen.getAllByRole('article')).toHaveLength(1)
    await user.click(screen.getByRole('link', { name: 'Lihat detail pengguna7' }))
    expect(
      await screen.findByRole('heading', { name: 'Nama Pengguna 7', level: 1 }),
    ).toBeInTheDocument()
    expect(screen.getByText('Kota Contoh')).toBeInTheDocument()
    expect(screen.queryByText('password-jangan-ditampilkan')).not.toBeInTheDocument()
    const detailCall = fetch.mock.calls.find(([url]) => new URL(url).pathname === '/users/7')
    expect(detailCall[1].headers.Authorization).toBe('Bearer demo-token')
    await user.click(screen.getByRole('button', { name: 'Keluar' }))
    expect(screen.getByRole('heading', { name: 'Masuk ke RUPA.' })).toBeInTheDocument()
  })

  it('menangani detail tidak ditemukan', async () => {
    sessionStorage.setItem('rupa-market:token', 'demo-token')
    window.history.replaceState({}, '', '/users/999')
    render(<App />)
    expect(
      await screen.findByRole('heading', { name: 'Pengguna tidak ditemukan' }),
    ).toBeInTheDocument()
  })

  it('mengulang request daftar pengguna setelah gagal', async () => {
    const user = userEvent.setup()
    sessionStorage.setItem('rupa-market:token', 'demo-token')
    window.history.replaceState({}, '', '/users')
    const workingFetch = fetch
    let failed = true
    vi.stubGlobal(
      'fetch',
      vi.fn((url, options) =>
        new URL(url).pathname === '/users' && failed
          ? Promise.resolve(new Response('', { status: 503 }))
          : workingFetch(url, options),
      ),
    )
    render(<App />)
    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('HTTP 503')
    failed = false
    await user.click(within(alert).getByRole('button', { name: 'Coba lagi' }))
    expect(await screen.findByText('pengguna1@example.com')).toBeInTheDocument()
  })
})
