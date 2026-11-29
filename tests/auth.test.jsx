import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { AuthProvider, useAuth } from '../src/features/auth/AuthContext.jsx'
import { ProtectedRoute } from '../src/features/auth/ProtectedRoute.jsx'
import { LoginPage } from '../src/pages/auth/LoginPage.jsx'
import { RegisterPage } from '../src/pages/auth/RegisterPage.jsx'

function PrivatePage() {
  const { logout } = useAuth()
  return (
    <>
      <h1>Daftar pengguna</h1>
      <button onClick={logout}>Keluar</button>
    </>
  )
}

function renderAuth(path = '/login') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/users" element={<PrivatePage />} />
          </Route>
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  )
}

async function fillRegistration(user, confirmation = 'example123') {
  await user.type(screen.getByLabelText('Nama depan'), 'Rupa')
  await user.type(screen.getByLabelText('Nama belakang'), 'Demo')
  await user.type(screen.getByLabelText('Email'), 'rupa@example.com')
  await user.type(screen.getByLabelText('Username'), 'rupademo')
  await user.type(screen.getByLabelText('Password', { exact: true }), 'example123')
  await user.type(screen.getByLabelText('Konfirmasi password'), confirmation)
}

describe('Authentication', () => {
  it('mengalihkan route privat ke login, menyimpan token, dan logout', async () => {
    const user = userEvent.setup()
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response(JSON.stringify({ token: 'demo-token' })))
    vi.stubGlobal('fetch', fetchMock)
    renderAuth('/users')
    expect(screen.getByRole('heading', { name: 'Masuk ke RUPA.' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Isi akun demo' }))
    await user.click(screen.getByRole('button', { name: 'Masuk', exact: true }))
    expect(await screen.findByRole('heading', { name: 'Daftar pengguna' })).toBeInTheDocument()
    expect(sessionStorage.getItem('rupa-market:token')).toBe('demo-token')
    expect(fetchMock.mock.calls[0][1].method).toBe('POST')
    expect(localStorage.getItem('password')).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Keluar' }))
    expect(screen.getByRole('heading', { name: 'Masuk ke RUPA.' })).toBeInTheDocument()
    expect(sessionStorage.getItem('rupa-market:token')).toBeNull()
  })

  it('menampilkan pesan login gagal tanpa membuka route privat', async () => {
    const user = userEvent.setup()
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('incorrect', { status: 401 })))
    renderAuth()
    await user.click(screen.getByRole('button', { name: 'Isi akun demo' }))
    await user.click(screen.getByRole('button', { name: 'Masuk', exact: true }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Username atau password salah')
    expect(sessionStorage.getItem('rupa-market:token')).toBeNull()
  })

  it('menolak kolom kosong sebelum mengirim request', async () => {
    const user = userEvent.setup()
    vi.stubGlobal('fetch', vi.fn())
    renderAuth('/register')
    await user.click(screen.getByRole('button', { name: 'Daftar', exact: true }))
    expect(screen.getByRole('alert')).toHaveTextContent('Semua kolom wajib diisi')
    expect(fetch).not.toHaveBeenCalled()
  })

  it('menolak konfirmasi password berbeda', async () => {
    const user = userEvent.setup()
    vi.stubGlobal('fetch', vi.fn())
    renderAuth('/register')
    await fillRegistration(user, 'different123')
    await user.click(screen.getByRole('button', { name: 'Daftar', exact: true }))
    expect(screen.getByRole('alert')).toHaveTextContent('Konfirmasi password belum sama')
    expect(fetch).not.toHaveBeenCalled()
  })

  it('mengirim register dan menjelaskan akun tidak persisten', async () => {
    const user = userEvent.setup()
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{"id":11}')))
    renderAuth('/register')
    await fillRegistration(user)
    await user.click(screen.getByRole('button', { name: 'Daftar', exact: true }))
    expect(await screen.findByRole('status')).toHaveTextContent('tidak menyimpan akun baru')
    const payload = JSON.parse(fetch.mock.calls[0][1].body)
    expect(payload.name).toEqual({ firstname: 'Rupa', lastname: 'Demo' })
    expect(payload).not.toHaveProperty('confirmPassword')
    expect(sessionStorage.getItem('rupa-market:token')).toBeNull()
  })

  it('menampilkan kegagalan register dari server', async () => {
    const user = userEvent.setup()
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('', { status: 500 })))
    renderAuth('/register')
    await fillRegistration(user)
    await user.click(screen.getByRole('button', { name: 'Daftar', exact: true }))
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('HTTP 500'))
    expect(screen.getByRole('button', { name: 'Daftar', exact: true })).toBeEnabled()
  })
})
