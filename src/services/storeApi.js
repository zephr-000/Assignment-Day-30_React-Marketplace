const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://fakestoreapi.com'

export async function request(path, options = {}) {
  let response

  try {
    response = await fetch(BASE_URL + path, options)
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new Error('Tidak bisa terhubung ke server. Periksa koneksi lalu coba lagi.')
  }

  if (response.status === 401 && path === '/auth/login') {
    throw new Error('Username atau password salah.')
  }

  if (!response.ok) {
    throw new Error(`Permintaan gagal (HTTP ${response.status}). Silakan coba lagi.`)
  }

  const text = await response.text()
  if (!text) return null

  try {
    return JSON.parse(text)
  } catch {
    throw new Error('Respons server tidak valid. Silakan coba lagi.')
  }
}

export function sendData(path, data) {
  return request(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
}
