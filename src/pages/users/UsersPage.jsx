import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../features/auth/AuthContext.jsx'
import { useFetch } from '../../hooks/useFetch.js'
import { Feedback } from '../../components/ui/Feedback.jsx'
import { Button } from '../../components/ui/Button.jsx'
import styles from './UsersPage.module.css'

export function UsersPage() {
  const { token } = useAuth()
  const { data, loading, error, retry } = useFetch('/users', token)
  const [page, setPage] = useState(1)
  const users = data || []
  const pageCount = Math.ceil(users.length / 6)
  const currentPage = Math.min(page, Math.max(1, pageCount))
  const displayedUsers = users.slice((currentPage - 1) * 6, currentPage * 6)

  useEffect(() => {
    document.title = 'Daftar pengguna — RUPA Market'
  }, [])

  return (
    <div className={`container ${styles.page}`}>
      <Link to="/" className={styles.back}>
        Kembali ke katalog
      </Link>
      <div className={styles.heading}>
        <div>
          <span className="eyebrow">KENALI PENGGUNA RUPA</span>
          <h1>
            Daftar pengguna<span>.</span>
          </h1>
        </div>
        {!loading && !error && <p>{users.length} pengguna</p>}
      </div>
      {loading && (
        <p className={styles.loading} role="status">
          Memuat daftar pengguna…
        </p>
      )}
      {error && (
        <Feedback error title="Daftar pengguna belum bisa dimuat" message={error} onRetry={retry} />
      )}
      {!loading && !error && users.length === 0 && (
        <Feedback title="Belum ada pengguna" message="Daftar pengguna masih kosong." />
      )}
      {!loading && !error && users.length > 0 && (
        <>
          <div className={styles.grid}>
            {displayedUsers.map((user) => (
              <article className={styles.userCard} key={user.id}>
                <span className={styles.avatar} aria-hidden="true">
                  {user.name?.firstname?.charAt(0).toUpperCase() || 'U'}
                </span>
                <h2>
                  {user.name?.firstname} {user.name?.lastname}
                </h2>
                <p className={styles.username}>@{user.username}</p>
                <p className={styles.email}>{user.email}</p>
                <Button
                  to={`/users/${user.id}`}
                  variant="secondary"
                  aria-label={`Lihat detail ${user.username}`}
                >
                  Lihat detail
                </Button>
              </article>
            ))}
          </div>
          {pageCount > 1 && (
            <nav className={styles.pagination} aria-label="Halaman pengguna">
              <Button
                variant="secondary"
                disabled={currentPage === 1}
                onClick={() => setPage(currentPage - 1)}
              >
                Sebelumnya
              </Button>
              <span aria-live="polite">
                {currentPage} / {pageCount}
              </span>
              <Button
                variant="secondary"
                disabled={currentPage === pageCount}
                onClick={() => setPage(currentPage + 1)}
              >
                Berikutnya
              </Button>
            </nav>
          )}
        </>
      )}
    </div>
  )
}
