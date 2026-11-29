import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { sendData } from '../../services/storeApi.js'
import { Button } from '../../components/ui/Button.jsx'
import styles from './AuthPage.module.css'

export function RegisterPage() {
  const [form, setForm] = useState({
    firstname: '',
    lastname: '',
    email: '',
    username: '',
    password: '',
    confirmPassword: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    document.title = 'Daftar | RUPA Market'
  }, [])

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (
      !form.firstname.trim() ||
      !form.lastname.trim() ||
      !form.email.trim() ||
      !form.username.trim() ||
      !form.password ||
      !form.confirmPassword
    ) {
      setError('Semua kolom wajib diisi.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError('Masukkan alamat email yang valid.')
      return
    }
    if (form.password.length < 6) {
      setError('Password minimal 6 karakter.')
      return
    }
    if (form.password !== form.confirmPassword) {
      setError('Konfirmasi password belum sama.')
      return
    }

    setLoading(true)
    try {
      const result = await sendData('/users', {
        email: form.email.trim(),
        username: form.username.trim(),
        password: form.password,
        name: { firstname: form.firstname.trim(), lastname: form.lastname.trim() },
        address: {
          city: '',
          street: '',
          number: 0,
          zipcode: '',
          geolocation: { lat: '', long: '' },
        },
        phone: '',
      })
      if (!result?.id) throw new Error('Pendaftaran belum berhasil. Silakan coba lagi.')
      setSuccess(true)
      setForm({
        firstname: '',
        lastname: '',
        email: '',
        username: '',
        password: '',
        confirmPassword: '',
      })
    } catch (error) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className={`container ${styles.page}`}>
        <section className={styles.card}>
          <span className="eyebrow">PENDAFTARAN SIMULASI</span>
          <h1>Permintaan berhasil.</h1>
          <p className={styles.success} role="status">
            Server menerima data pendaftaran. Fake Store API tidak menyimpan akun baru, jadi akun
            ini belum bisa dipakai untuk login.
          </p>
          <Button to="/login">Masuk dengan akun demo</Button>
        </section>
      </div>
    )
  }

  return (
    <div className={`container ${styles.page}`}>
      <section className={`${styles.card} ${styles.registerCard}`}>
        <span className="eyebrow">KENALAN DULU, YUK</span>
        <h1>Daftar di RUPA.</h1>
        <p className={styles.note}>
          Ini form latihan menggunakan Fake Store API. Gunakan data contoh. Pendaftaran tidak
          menyimpan akun baru; untuk masuk, gunakan akun demo di halaman login.
        </p>
        <form onSubmit={handleSubmit} noValidate>
          <fieldset disabled={loading} className={styles.fields}>
            <legend className="sr-only">Data pendaftaran</legend>
            <div className={styles.row}>
              <div className={styles.field}>
                <label htmlFor="firstname">Nama depan</label>
                <input
                  id="firstname"
                  name="firstname"
                  autoComplete="given-name"
                  value={form.firstname}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className={styles.field}>
                <label htmlFor="lastname">Nama belakang</label>
                <input
                  id="lastname"
                  name="lastname"
                  autoComplete="family-name"
                  value={form.lastname}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
            <div className={styles.field}>
              <label htmlFor="email">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>
            <div className={styles.field}>
              <label htmlFor="register-username">Username</label>
              <input
                id="register-username"
                name="username"
                autoComplete="username"
                value={form.username}
                onChange={handleChange}
                required
              />
            </div>
            <div className={styles.field}>
              <label htmlFor="register-password">Password</label>
              <input
                id="register-password"
                name="password"
                type="password"
                autoComplete="new-password"
                minLength={6}
                value={form.password}
                onChange={handleChange}
                required
                aria-describedby="password-help"
              />
              <small id="password-help">Minimal 6 karakter.</small>
            </div>
            <div className={styles.field}>
              <label htmlFor="confirmPassword">Konfirmasi password</label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                value={form.confirmPassword}
                onChange={handleChange}
                required
              />
            </div>
          </fieldset>
          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}
          <Button type="submit" className={styles.submit} disabled={loading}>
            {loading ? 'Mengirim pendaftaran…' : 'Daftar'}
          </Button>
        </form>
        <p className={styles.switch}>
          Sudah punya akun demo? <Link to="/login">Masuk</Link>
        </p>
      </section>
    </div>
  )
}
