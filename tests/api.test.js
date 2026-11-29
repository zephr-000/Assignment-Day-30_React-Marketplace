import { describe, expect, it, vi } from 'vitest'
import { getProduct, getProducts } from '../src/services/storeApi.js'

describe('Penanganan respons API', () => {
  it('menolak HTTP error tanpa menganggapnya sebagai katalog kosong', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('', { status: 503 })))
    await expect(getProducts()).rejects.toThrow('503')
  })
  it('menolak respons dengan skema salah', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{"products":[]}')))
    await expect(getProducts()).rejects.toThrow('Data produk tidak sesuai')
  })
  it('menganggap respons detail kosong sebagai produk tidak ditemukan', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('')))
    expect(await getProduct('999')).toBeNull()
  })
  it('menolak ID invalid tanpa request ke server', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    expect(await getProduct('invalid')).toBeNull()
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
