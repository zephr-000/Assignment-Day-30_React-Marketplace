import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../src/app/App.jsx'
import { products, categories } from './fixtures/products.js'

let failMutation

beforeEach(() => {
  failMutation = false
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url, options = {}) => {
      const path = new URL(url).pathname
      if (options.method === 'POST' || options.method === 'PUT' || options.method === 'DELETE') {
        if (failMutation) return new Response('', { status: 500 })
        if (options.method === 'DELETE') return new Response('null')
        const id = options.method === 'POST' ? 21 : Number(path.split('/').pop())
        return new Response(JSON.stringify({ ...JSON.parse(options.body), id }))
      }
      if (path === '/products/categories') return new Response(JSON.stringify(categories))
      if (path === '/products') return new Response(JSON.stringify(products.slice(0, 3)))
      return new Response('null')
    }),
  )
})

async function openSeller() {
  sessionStorage.setItem('rupa-market:token', 'demo-token')
  window.history.replaceState({}, '', '/seller/products')
  render(<App />)
  await screen.findByRole('heading', { name: 'Produk uji 1' })
}

async function fillProduct(user, title = 'Produk baru') {
  await user.type(screen.getByLabelText('Nama produk'), title)
  await user.type(screen.getByLabelText('Harga (USD)'), '25.5')
  await user.selectOptions(screen.getByLabelText('Kategori'), 'electronics')
  await user.type(screen.getByLabelText('URL gambar'), 'https://example.com/new.png')
  await user.type(screen.getByLabelText('Deskripsi'), 'Deskripsi produk baru')
}

function mutationCalls() {
  return fetch.mock.calls.filter(([, options]) =>
    ['POST', 'PUT', 'DELETE'].includes(options?.method),
  )
}

describe('Kelola produk', () => {
  it('memerlukan login untuk membuka halaman seller', async () => {
    window.history.replaceState({}, '', '/seller/products')
    render(<App />)
    expect(await screen.findByRole('heading', { name: 'Masuk ke RUPA.' })).toBeInTheDocument()
    expect(mutationCalls()).toHaveLength(0)
  })

  it('memvalidasi form sebelum mengirim POST', async () => {
    const user = userEvent.setup()
    await openSeller()
    await user.click(screen.getByRole('button', { name: 'Tambah produk' }))
    await user.click(screen.getByRole('button', { name: 'Simpan produk' }))
    expect(screen.getByRole('alert')).toHaveTextContent('wajib diisi')
    await fillProduct(user)
    await user.clear(screen.getByLabelText('Harga (USD)'))
    await user.type(screen.getByLabelText('Harga (USD)'), '-1')
    await user.click(screen.getByRole('button', { name: 'Simpan produk' }))
    expect(screen.getByRole('alert')).toHaveTextContent('lebih dari 0')
    await user.clear(screen.getByLabelText('Harga (USD)'))
    await user.type(screen.getByLabelText('Harga (USD)'), '20')
    await user.clear(screen.getByLabelText('URL gambar'))
    await user.type(screen.getByLabelText('URL gambar'), 'gambar-salah')
    await user.click(screen.getByRole('button', { name: 'Simpan produk' }))
    expect(screen.getByRole('alert')).toHaveTextContent('URL gambar')
    expect(mutationCalls()).toHaveLength(0)
  })

  it('menambah dua produk meskipun API memberikan ID yang sama', async () => {
    const user = userEvent.setup()
    await openSeller()
    for (const title of ['Produk pertama', 'Produk kedua']) {
      await user.click(screen.getByRole('button', { name: 'Tambah produk' }))
      await fillProduct(user, title)
      await user.click(screen.getByRole('button', { name: 'Simpan produk' }))
      await screen.findByRole('heading', { name: title })
    }
    expect(screen.getAllByRole('article')).toHaveLength(5)
    const [url, options] = mutationCalls()[0]
    expect(new URL(url).pathname).toBe('/products')
    expect(options.method).toBe('POST')
    expect(JSON.parse(options.body).price).toBe(25.5)
    expect(options.headers.Authorization).toBe('Bearer demo-token')
    await user.click(screen.getByRole('button', { name: 'Edit Produk kedua' }))
    await user.clear(screen.getByLabelText('Nama produk'))
    await user.type(screen.getByLabelText('Nama produk'), 'Produk kedua diedit')
    await user.click(screen.getByRole('button', { name: 'Simpan produk' }))
    expect(await screen.findByRole('heading', { name: 'Produk kedua diedit' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Produk pertama' })).toBeInTheDocument()
  })

  it('mengisi data lama dan mengirim PUT sesuai ID produk', async () => {
    const user = userEvent.setup()
    await openSeller()
    await user.click(screen.getByRole('button', { name: 'Edit Produk uji 2' }))
    expect(screen.getByLabelText('Nama produk')).toHaveValue('Produk uji 2')
    expect(screen.getByLabelText('Harga (USD)')).toHaveValue(20)
    await user.clear(screen.getByLabelText('Nama produk'))
    await user.type(screen.getByLabelText('Nama produk'), 'Nama baru')
    await user.click(screen.getByRole('button', { name: 'Simpan produk' }))
    await screen.findByRole('heading', { name: 'Nama baru' })
    expect(mutationCalls()[0][0]).toMatch(/\/products\/2$/)
    expect(mutationCalls()[0][1].method).toBe('PUT')
    expect(screen.getByRole('heading', { name: 'Produk uji 1' })).toBeInTheDocument()
  })

  it('mempertahankan input saat server gagal dan dapat dicoba lagi', async () => {
    const user = userEvent.setup()
    await openSeller()
    await user.click(screen.getByRole('button', { name: 'Tambah produk' }))
    await fillProduct(user)
    failMutation = true
    await user.click(screen.getByRole('button', { name: 'Simpan produk' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('HTTP 500')
    expect(screen.getByLabelText('Nama produk')).toHaveValue('Produk baru')
    expect(screen.getByRole('button', { name: 'Simpan produk' })).toBeEnabled()
    failMutation = false
    await user.click(screen.getByRole('button', { name: 'Simpan produk' }))
    expect(await screen.findByRole('heading', { name: 'Produk baru' })).toBeInTheDocument()
  })
})

describe('Hapus produk', () => {
  it('tidak mengirim DELETE sebelum dikonfirmasi atau setelah dibatalkan', async () => {
    const user = userEvent.setup()
    await openSeller()
    await user.click(screen.getByRole('button', { name: 'Hapus Produk uji 1' }))
    const confirmation = screen.getByRole('region', { name: 'Konfirmasi hapus' })
    expect(confirmation).toHaveTextContent('Produk uji 1')
    expect(mutationCalls()).toHaveLength(0)
    await user.click(within(confirmation).getByRole('button', { name: 'Batal hapus' }))
    expect(screen.queryByRole('region', { name: 'Konfirmasi hapus' })).not.toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(3)
    expect(mutationCalls()).toHaveLength(0)
  })

  it('mengirim DELETE sesuai ID dan hanya menghapus produk terpilih', async () => {
    const user = userEvent.setup()
    await openSeller()
    await user.click(screen.getByRole('button', { name: 'Hapus Produk uji 2' }))
    await user.click(screen.getByRole('button', { name: 'Ya, hapus produk' }))
    await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(2))
    expect(screen.queryByRole('heading', { name: 'Produk uji 2' })).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Produk uji 1' })).toBeInTheDocument()
    const [url, options] = mutationCalls()[0]
    expect(new URL(url).pathname).toBe('/products/2')
    expect(options.method).toBe('DELETE')
    expect(options.headers.Authorization).toBe('Bearer demo-token')
  })

  it('tidak menghapus daftar saat server gagal dan bisa mencoba ulang', async () => {
    const user = userEvent.setup()
    await openSeller()
    failMutation = true
    await user.click(screen.getByRole('button', { name: 'Hapus Produk uji 1' }))
    await user.click(screen.getByRole('button', { name: 'Ya, hapus produk' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('HTTP 500')
    expect(screen.getAllByRole('article')).toHaveLength(3)
    failMutation = false
    await user.click(screen.getByRole('button', { name: 'Ya, hapus produk' }))
    await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(2))
  })

  it('menghapus satu produk baru dengan ID respons yang sama', async () => {
    const user = userEvent.setup()
    await openSeller()
    for (const title of ['Produk A', 'Produk B']) {
      await user.click(screen.getByRole('button', { name: 'Tambah produk' }))
      await fillProduct(user, title)
      await user.click(screen.getByRole('button', { name: 'Simpan produk' }))
      await screen.findByRole('heading', { name: title })
    }
    await user.click(screen.getByRole('button', { name: 'Hapus Produk A' }))
    await user.click(screen.getByRole('button', { name: 'Ya, hapus produk' }))
    await waitFor(() =>
      expect(screen.queryByRole('heading', { name: 'Produk A' })).not.toBeInTheDocument(),
    )
    expect(screen.getByRole('heading', { name: 'Produk B' })).toBeInTheDocument()
  })
})

describe('Navigasi seller', () => {
  it('kembali ke halaman seller setelah login dari protected route', async () => {
    const user = userEvent.setup()
    const workingFetch = fetch
    vi.stubGlobal(
      'fetch',
      vi.fn((url, options) =>
        new URL(url).pathname === '/auth/login'
          ? Promise.resolve(new Response('{"token":"demo-token"}'))
          : workingFetch(url, options),
      ),
    )
    window.history.replaceState({}, '', '/seller/products')
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'Isi akun demo' }))
    await user.click(screen.getByRole('button', { name: 'Masuk', exact: true }))
    expect(await screen.findByRole('heading', { name: 'Kelola produk.' })).toBeInTheDocument()
    expect(window.location.pathname).toBe('/seller/products')
  })
})
