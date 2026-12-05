import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../features/auth/AuthContext.jsx'
import { useCart } from '../../features/cart/CartContext.jsx'
import { Icon } from '../ui/Icon.jsx'
import styles from './StoreLayout.module.css'

export function Brand() {
  return (
    <Link className={styles.brand} to="/" aria-label="RUPA Market, beranda">
      <span className={styles.brandIcon}>
        <Icon name="bag" size={27} />
      </span>
      <span>
        RUPA<span className={styles.brandSmall}>MARKET</span>
      </span>
    </Link>
  )
}

export function StoreLayout() {
  const { count, notice } = useCart()
  const { token, logout, sessionSaved } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect
    setMenuOpen(false)
    window.scrollTo(0, 0)
  }, [location.pathname])

  return (
    <>
      <a className={styles.skip} href="#main">
        Langsung ke konten
      </a>
      <div className={styles.announcement}>
        BANYAK PILIHAN. SATU TEMPAT. <span>Temukan rupa favoritmu.</span>
      </div>
      <header className={styles.header}>
        <div className={`container ${styles.headerInner}`}>
          <Brand />
          <nav
            id="main-navigation"
            aria-label="Navigasi utama"
            className={`${styles.nav} ${menuOpen ? styles.open : ''}`}
          >
            <NavLink
              end
              to="/"
              className={({ isActive }) => (isActive ? styles.active : '')}
              onClick={() => setMenuOpen(false)}
            >
              Jelajah
            </NavLink>
            <Link to="/?category=women%27s+clothing" onClick={() => setMenuOpen(false)}>
              Wanita
            </Link>
            <Link to="/?category=men%27s+clothing" onClick={() => setMenuOpen(false)}>
              Pria
            </Link>
            <Link to="/?category=jewelery" onClick={() => setMenuOpen(false)}>
              Perhiasan
            </Link>
            <Link to="/?category=electronics" onClick={() => setMenuOpen(false)}>
              Elektronik
            </Link>
            {token && (
              <>
                <NavLink
                  to="/seller/products"
                  className={({ isActive }) => (isActive ? styles.active : '')}
                  onClick={() => setMenuOpen(false)}
                >
                  Kelola produk
                </NavLink>
                <NavLink
                  to="/users"
                  className={({ isActive }) => (isActive ? styles.active : '')}
                  onClick={() => setMenuOpen(false)}
                >
                  Pengguna
                </NavLink>
              </>
            )}
          </nav>
          <div className={styles.headerActions}>
            {token ? (
              <button className={styles.authLink} onClick={logout}>
                Keluar
              </button>
            ) : (
              <Link className={styles.authLink} to="/login">
                Masuk
              </Link>
            )}
            <Link to="/cart" className={styles.cart} aria-label={`Keranjang, ${count} barang`}>
              <Icon name="bag" />
              <span className={styles.cartLabel}>Keranjang</span>
              <span className={styles.count}>{count}</span>
            </Link>
            <button
              className={styles.menuToggle}
              aria-label={menuOpen ? 'Tutup navigasi' : 'Buka navigasi'}
              aria-expanded={menuOpen}
              aria-controls="main-navigation"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <Icon name={menuOpen ? 'close' : 'menu'} />
            </button>
          </div>
        </div>
      </header>
      {token && !sessionSaved && (
        <p className={styles.sessionNote} role="status">
          Sesi login hanya berlaku sampai halaman dimuat ulang karena penyimpanan browser tidak
          tersedia.
        </p>
      )}
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <footer className={styles.footer}>
        <div className={`container ${styles.footerInner}`}>
          <div>
            <Brand />
            <p>
              Beragam kebutuhan. Banyak pilihan.
              <br />
              Temukan yang pas untuk keseharianmu.
            </p>
          </div>
          <div>
            <h2>Jelajahi RUPA</h2>
            <Link to="/">Semua produk</Link>
            <Link to="/?category=women%27s+clothing">Pakaian wanita</Link>
            <Link to="/?category=men%27s+clothing">Pakaian pria</Link>
          </div>
          <div>
            <h2>Pilihan lainnya</h2>
            <Link to="/?category=jewelery">Perhiasan</Link>
            <Link to="/?category=electronics">Elektronik</Link>
            <Link to="/cart">Keranjang saya</Link>
          </div>
          <div className={styles.footerNote}>
            <Icon name="sparkle" size={36} />
            <h2>
              Selalu ada
              <br />
              yang cocok.
            </h2>
            <span>MAKE IT YOUR EVERYDAY.</span>
          </div>
        </div>
        <div className={`container ${styles.footerBottom}`}>
          <span>© 2026 RUPA Market</span>
          <span>Proyek pembelajaran · Katalog dari Fake Store API · Harga USD</span>
        </div>
      </footer>
      <div className={styles.toastRegion} aria-live="polite" aria-atomic="true">
        {notice && (
          <div className={styles.toast}>
            <Icon name="check" />
            <span>{notice}</span>
            <Link to="/cart">Lihat</Link>
          </div>
        )}
      </div>
    </>
  )
}
