import { describe, expect, it, vi } from 'vitest'
import { request, sendData } from '../src/services/storeApi.js'

describe('Permintaan API', () => {
  it('menangani HTTP error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('', { status: 503 })))
    await expect(request('/products')).rejects.toThrow('503')
  })
  it('menangani JSON yang rusak', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('invalid json')))
    await expect(request('/products')).rejects.toThrow('Respons server tidak valid')
  })
  it('mengembalikan null untuk detail kosong', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('')))
    expect(await request('/products/999')).toBeNull()
  })
  it('menampilkan pesan saat login ditolak server', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response('incorrect password', { status: 401 })),
    )
    await expect(sendData('/auth/login', { username: 'test', password: 'wrong' })).rejects.toThrow(
      'Username atau password salah',
    )
  })
})
