import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../../features/auth/AuthContext.jsx'
import { useFetch } from '../../hooks/useFetch.js'
import { Feedback } from '../../components/ui/Feedback.jsx'
import { Button } from '../../components/ui/Button.jsx'
import styles from './UsersPage.module.css'

function UserDetail({ userId }) {
  const { token } = useAuth()
  const { data: user, loading, error, retry } = useFetch('/users/' + userId, token)

  useEffect(() => {
    document.title = 'Detail pengguna | RUPA Market'
  }, [])

  if (loading)
    return (
      <p className={styles.loading} role="status">
        Memuat detail pengguna…
      </p>
    )
  if (error)
    return (
      <Feedback error title="Detail pengguna belum bisa dimuat" message={error} onRetry={retry} />
    )
  if (!user)
    return (
      <Feedback
        title="Pengguna tidak ditemukan"
        message="Pengguna dengan ID tersebut tidak tersedia."
        action={<Button to="/users">Kembali ke daftar pengguna</Button>}
      />
    )

  return (
    <article className={styles.detail}>
      <div className={styles.profile}>
        <span className={styles.avatar} aria-hidden="true">
          {user.name?.firstname?.charAt(0).toUpperCase() || 'U'}
        </span>
        <h1>
          {user.name?.firstname} {user.name?.lastname}
        </h1>
        <p>@{user.username}</p>
      </div>
      <div className={styles.information}>
        <h2>Informasi pengguna</h2>
        <dl>
          <div>
            <dt>ID pengguna</dt>
            <dd>#{user.id}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>{user.email || 'Belum diisi'}</dd>
          </div>
          <div>
            <dt>Telepon</dt>
            <dd>{user.phone || 'Belum diisi'}</dd>
          </div>
          <div>
            <dt>Kota</dt>
            <dd>{user.address?.city || 'Belum diisi'}</dd>
          </div>
          <div>
            <dt>Jalan</dt>
            <dd>{user.address?.street || 'Belum diisi'}</dd>
          </div>
          <div>
            <dt>Nomor rumah</dt>
            <dd>{user.address?.number ?? 'Belum diisi'}</dd>
          </div>
          <div>
            <dt>Kode pos</dt>
            <dd>{user.address?.zipcode || 'Belum diisi'}</dd>
          </div>
        </dl>
      </div>
    </article>
  )
}

export function UserDetailPage() {
  const { userId } = useParams()
  const validId = /^\d+$/.test(userId) && Number(userId) > 0

  return (
    <div className={`container ${styles.page}`}>
      <Link to="/users" className={styles.back}>
        Kembali ke daftar pengguna
      </Link>
      <div className={styles.detailContent}>
        {validId ? (
          <UserDetail key={userId} userId={userId} />
        ) : (
          <Feedback title="Pengguna tidak ditemukan" message="ID pengguna tidak valid." />
        )}
      </div>
    </div>
  )
}
