import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../src/app/App.jsx'
import { products, categories } from './fixtures/products.js'

beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url) => {
      const path = new URL(url).pathname
      if (path === '/products/categories') return new Response(JSON.stringify(categories))
      if (path.startsWith('/products/category/')) {
        const category = decodeURIComponent(path.slice('/products/category/'.length))
        return new Response(
          JSON.stringify(products.filter((product) => product.category === category)),
        )
      }
      if (path === '/products') return new Response(JSON.stringify(products))
      const id = Number(path.split('/').pop())
      return new Response(JSON.stringify(products.find((item) => item.id === id) || null))
    }),
  )
})

describe('Alur belanja React', () => {
  it('pindah halaman, filter, pencarian kosong, dan reset filter', async () => {
    const user = userEvent.setup()
    render(<App />)
    await screen.findByText('Menampilkan 1–8 dari 11 produk')
    expect(screen.getAllByRole('article')).toHaveLength(8)
    await user.click(screen.getByRole('button', { name: 'Halaman 2', exact: true }))
    expect(screen.getByText('Menampilkan 9–11 dari 11 produk')).toBeInTheDocument()
    const filter = screen.getByRole('group', { name: 'Filter kategori' })
    await user.click(within(filter).getByRole('button', { name: 'Elektronik' }))
    await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(2))
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('/products/category/electronics'),
      expect.any(Object),
    )
    expect(window.location.search).not.toContain('page=2')
    await user.type(screen.getByRole('searchbox', { name: 'Cari produk' }), 'tidak-ada')
    expect(screen.getByRole('heading', { name: 'Belum ketemu yang pas?' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Lihat semua produk' }))
    expect(screen.getAllByRole('article')).toHaveLength(8)
  })

  it('membuka detail, menambah keranjang, mengubah jumlah dan menghapusnya', async () => {
    const user = userEvent.setup()
    window.history.replaceState({}, '', '/products/2')
    const view = render(<App />)
    await screen.findByRole('heading', { name: 'Produk uji 2', level: 1 })
    expect(fetch).toHaveBeenCalledWith(expect.stringContaining('/products/2'), expect.any(Object))
    await user.click(screen.getByRole('button', { name: 'Tambah jumlah', exact: true }))
    await user.click(screen.getByRole('button', { name: 'Tambah ke keranjang', exact: true }))
    await user.click(screen.getByRole('link', { name: 'Keranjang, 2 barang' }))
    expect(screen.getByRole('heading', { name: 'Keranjangmu.' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Tambah jumlah Produk uji 2' }))
    expect(screen.getByLabelText('Jumlah Produk uji 2')).toHaveTextContent('3')
    expect(screen.getAllByText('$60.00').length).toBeGreaterThan(0)
    view.unmount()
    render(<App />)
    expect(screen.getByLabelText('Jumlah Produk uji 2')).toHaveTextContent('3')
    await user.click(screen.getByRole('button', { name: 'Hapus Produk uji 2' }))
    expect(
      screen.getByRole('heading', { name: 'Masih ada ruang untuk favoritmu' }),
    ).toBeInTheDocument()
  })

  it('menampilkan error dan berhasil memuat ulang saat retry', async () => {
    const user = userEvent.setup()
    const workingFetch = fetch
    let fail = true
    vi.stubGlobal(
      'fetch',
      vi.fn((url) =>
        new URL(url).pathname === '/products' && fail
          ? Promise.resolve(new Response('', { status: 503 }))
          : workingFetch(url),
      ),
    )
    render(<App />)
    await screen.findByRole('heading', { name: 'Koleksi belum bisa dimuat' })
    fail = false
    await user.click(screen.getByRole('button', { name: 'Coba lagi' }))
    await screen.findByText('Menampilkan 1–8 dari 11 produk')
  })

  it('menampilkan produk tidak ditemukan untuk deep link yang tidak valid', async () => {
    window.history.replaceState({}, '', '/products/999')
    render(<App />)
    expect(
      await screen.findByRole('heading', { name: 'Produk tidak ditemukan' }),
    ).toBeInTheDocument()
  })
})

describe('Endpoint kategori', () => {
  it('mengambil kategori dengan spasi dari endpoint yang sesuai', async () => {
    window.history.replaceState({}, '', '/?category=men%27s+clothing')
    render(<App />)
    await screen.findByText('Menampilkan 1–8 dari 9 produk · Pakaian pria')
    const paths = fetch.mock.calls.map(([url]) => decodeURIComponent(new URL(url).pathname))
    expect(paths).toContain("/products/category/men's clothing")
  })

  it('menampilkan error kategori dan mencoba endpoint yang sama saat retry', async () => {
    const user = userEvent.setup()
    const workingFetch = fetch
    let failed = true
    vi.stubGlobal(
      'fetch',
      vi.fn((url, options) =>
        new URL(url).pathname === '/products/category/electronics' && failed
          ? Promise.resolve(new Response('', { status: 503 }))
          : workingFetch(url, options),
      ),
    )
    window.history.replaceState({}, '', '/?category=electronics')
    render(<App />)
    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('HTTP 503')
    expect(screen.queryAllByRole('article')).toHaveLength(0)
    failed = false
    await user.click(within(alert).getByRole('button', { name: 'Coba lagi' }))
    await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(2))
  })
})
