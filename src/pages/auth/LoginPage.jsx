import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../features/auth/AuthContext.jsx'
import { Button } from '../../components/ui/Button.jsx'
import styles from './AuthPage.module.css'

export function LoginPage() {
  const { token, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const requestedPage = location.state?.from || '/users'
  const nextPage =
    requestedPage === '/cart' ||
    requestedPage.startsWith('/users') ||
    requestedPage.startsWith('/seller/')
      ? requestedPage
      : '/users'

  useEffect(() => {
    document.title = 'Masuk | RUPA Market'
  }, [])

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!username.trim() || !password) {
      setError('Isi username dan password terlebih dahulu.')
      return
    }

    setLoading(true)
    try {
      await login(username.trim(), password)
      navigate(nextPage, { replace: true })
    } catch (error) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  function fillDemoAccount() {
    setUsername('mor_2314')
    setPassword('83r5^_')
    setError('')
  }

  if (token) return <Navigate to={nextPage} replace />

  return (
    <div className={`container ${styles.page}`}>
      <section className={styles.card}>
        <span className="eyebrow">SELAMAT DATANG KEMBALI</span>
        <h1>Masuk ke RUPA.</h1>
        <p className={styles.description}>
          Masuk untuk mengelola produk serta melihat daftar dan detail pengguna.
        </p>
        {location.state?.from && (
          <p className={styles.note}>Kamu perlu login untuk membuka halaman tersebut.</p>
        )}
        <form onSubmit={handleSubmit} noValidate>
          <div className={styles.field}>
            <label htmlFor="username">Username</label>
            <input
              id="username"
              name="username"
              autoComplete="username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              required
              disabled={loading}
            />
          </div>
          <div className={styles.field}>
            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              disabled={loading}
            />
          </div>
          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}
          <Button type="submit" className={styles.submit} disabled={loading}>
            {loading ? 'Sedang masuk…' : 'Masuk'}
          </Button>
        </form>
        <div className={styles.demo}>
          <strong>Akun demo untuk mencoba</strong>
          <p>
            Username: <code>mor_2314</code>
            <br />
            Password: <code>83r5^_</code>
          </p>
          <button type="button" onClick={fillDemoAccount} disabled={loading}>
            Isi akun demo
          </button>
        </div>
        <p className={styles.switch}>
          Belum punya akun? <Link to="/register">Daftar</Link>
        </p>
      </section>
    </div>
  )
}
