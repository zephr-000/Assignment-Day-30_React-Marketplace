import { useEffect } from 'react'
import { useFetch } from '../../hooks/useFetch.js'
import { useSearchParams, Link } from 'react-router-dom'
import { useProducts } from '../../features/products/ProductsContext.jsx'
import { categoryLabel, selectProducts } from '../../features/products/productUtils.js'
import { ProductCard } from '../../features/products/components/ProductCard.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { ProductImage } from '../../components/ui/ProductImage.jsx'
import { Feedback, ProductSkeletons } from '../../components/ui/Feedback.jsx'
import { Icon } from '../../components/ui/Icon.jsx'
import styles from './CatalogPage.module.css'

function CatalogHero({ products }) {
  const clothing = products.find((product) => product.category === "men's clothing")
  const electronics = products.find((product) => product.category === 'electronics')
  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.heroCopy}>
        <span className={styles.heroTag}>
          <span /> PILIHAN UNTUK SETIAP HARI
        </span>
        <h1 id="hero-title">
          Serba ada.
          <br />
          Satu <span>RUPA.</span>
        </h1>
        <p>
          Pakaian, perhiasan, sampai elektronik.
          <br className={styles.desktopBreak} /> Beragam pilihan untuk keseharianmu.
        </p>
        <a href="#catalog" className={styles.explore}>
          Jelajahi koleksi <Icon name="bag" />
        </a>
        <div className={styles.heroFoot}>
          <span>PAKAIAN</span>
          <i /> <span>PERHIASAN</span>
          <i /> <span>ELEKTRONIK</span>
        </div>
      </div>
      <div className={styles.heroArt}>
        <div className={styles.artGrid} />
        <span className={styles.artTop}>THE EVERYDAY EDIT</span>
        <span className={styles.sticker}>
          PILIH
          <br />
          CARAMU.
        </span>
        <Icon name="sparkle" size={64} className={styles.sparkle} />
        <div className={styles.mainProduct}>
          {clothing ? (
            <Link to={`/products/${clothing.id}`} aria-label={`Lihat ${clothing.title}`}>
              <ProductImage src={clothing.image} alt={clothing.title} eager />
            </Link>
          ) : (
            <Icon name="shirt" size={120} />
          )}
          <span>PILIHAN SEHARI-HARI.</span>
        </div>
        <div className={styles.extraProduct}>
          {electronics ? (
            <Link to={`/products/${electronics.id}`} aria-label={`Lihat ${electronics.title}`}>
              <ProductImage src={electronics.image} alt={electronics.title} eager />
            </Link>
          ) : (
            <Icon name="bag" size={80} />
          )}
          <span>LENGKAPI KEBUTUHANMU.</span>
        </div>
        <span className={styles.artBottom}>GOOD FINDS. GREAT DAYS.</span>
      </div>
    </section>
  )
}

function CatalogContent({ category }) {
  const { products: allProducts, categories } = useProducts()
  const categoryPath = category ? '/products/category/' + encodeURIComponent(category) : null
  const categoryProducts = useFetch(categoryPath)
  const products = category ? categoryProducts : allProducts
  const [params, setParams] = useSearchParams()
  const query = params.get('q') || ''
  const requestedSort = params.get('sort') || 'default'
  const sort = ['default', 'price-asc', 'price-desc', 'rating'].includes(requestedSort)
    ? requestedSort
    : 'default'
  const selection = selectProducts(products.data || [], {
    query,
    category,
    sort,
    page: params.get('page'),
  })
  const categoryOptions = categories.data || [
    ...new Set((allProducts.data || []).map((product) => product.category)),
  ]
  useEffect(() => {
    document.title = 'RUPA Market | Temukan rupa favoritmu'
  }, [])

  function updateParam(key, value, replace = false) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    if (key !== 'page') next.delete('page')
    setParams(next, { replace, preventScrollReset: true })
  }
  function changePage(page) {
    updateParam('page', page === 1 ? '' : String(page))
    document.getElementById('catalog')?.scrollIntoView({ block: 'start' })
  }

  return (
    <div className="container">
      <CatalogHero products={allProducts.data || []} />
      <div className={styles.categoryRibbon}>
        <Icon name="sparkle" />
        <span>BANYAK PILIHAN. TANPA RIBET.</span>
        <Icon name="sparkle" />
        <span>DARI KEBUTUHAN, JADI FAVORIT.</span>
        <Icon name="sparkle" />
      </div>
      <section className={styles.catalog} id="catalog" aria-labelledby="catalog-title">
        <div className={styles.sectionHeading}>
          <div>
            <span className="eyebrow">TEMUKAN FAVORIT BARUMU</span>
            <h2 id="catalog-title">
              Koleksi pilihan<span>.</span>
            </h2>
          </div>
          <span className={styles.productCount}>
            {products.loading
              ? 'Memuat koleksi…'
              : `${products.data?.length || 0} produk untuk dijelajahi`}
          </span>
        </div>
        <div className={styles.categoryTabs} role="group" aria-label="Filter kategori">
          <button
            className={!category ? styles.selected : ''}
            aria-pressed={!category}
            onClick={() => updateParam('category', '')}
          >
            Semua produk
          </button>
          {categoryOptions.map((item, index) => (
            <button
              key={item}
              className={category === item ? styles.selected : ''}
              aria-pressed={category === item}
              onClick={() => updateParam('category', item)}
            >
              <span
                className={styles.categoryDot}
                style={{ background: ['#ff9ce5', '#b8b0fa', '#9ce6dc', '#ffb78d'][index % 4] }}
              />
              {categoryLabel(item)}
            </button>
          ))}
        </div>
        {categories.error && (
          <p className={styles.categoryError}>
            Daftar kategori dari server belum tersedia.{' '}
            {categoryOptions.length > 0 && 'Kategori ditampilkan dari produk yang berhasil dimuat.'}{' '}
            <button onClick={categories.retry}>Muat ulang kategori</button>
          </p>
        )}
        <div className={styles.toolbar}>
          <div className={styles.search}>
            <Icon name="search" />
            <input
              type="search"
              aria-label="Cari produk"
              placeholder="Cari barang favoritmu…"
              value={query}
              onChange={(event) => updateParam('q', event.target.value, true)}
            />
            {query && (
              <button aria-label="Hapus pencarian" onClick={() => updateParam('q', '', true)}>
                <Icon name="close" size={16} />
              </button>
            )}
          </div>
          <div className={styles.sort}>
            <label htmlFor="product-sort">Urutkan:</label>
            <select
              id="product-sort"
              value={sort}
              onChange={(event) => updateParam('sort', event.target.value)}
            >
              <option value="default">Pilihan awal</option>
              <option value="price-asc">Harga terendah</option>
              <option value="price-desc">Harga tertinggi</option>
              <option value="rating">Rating tertinggi</option>
            </select>
          </div>
        </div>
        <div className={styles.resultSummary} aria-live="polite">
          {!products.loading && !products.error && (
            <span>
              {selection.total
                ? `Menampilkan ${selection.start + 1}–${selection.start + selection.items.length} dari ${selection.total} produk`
                : 'Tidak ada produk yang cocok'}
              {category && ` · ${categoryLabel(category)}`}
            </span>
          )}
          {(category || query) && (
            <button onClick={() => setParams({})}>
              Reset filter <Icon name="close" size={13} />
            </button>
          )}
        </div>
        {products.loading ? (
          <ProductSkeletons />
        ) : products.error ? (
          <Feedback
            error
            title="Koleksi belum bisa dimuat"
            message={products.error}
            onRetry={products.retry}
          />
        ) : selection.items.length ? (
          <>
            <div className={styles.grid}>
              {selection.items.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
            <nav className={styles.pagination} aria-label="Halaman katalog">
              <button
                disabled={selection.currentPage === 1}
                onClick={() => changePage(selection.currentPage - 1)}
                aria-label="Halaman sebelumnya"
              >
                <Icon name="chevron" style={{ transform: 'rotate(180deg)' }} />
              </button>
              {Array.from({ length: selection.pageCount }, (_, index) => index + 1).map((page) => (
                <button
                  key={page}
                  aria-label={`Halaman ${page}`}
                  aria-current={page === selection.currentPage ? 'page' : undefined}
                  className={page === selection.currentPage ? styles.currentPage : ''}
                  onClick={() => changePage(page)}
                >
                  {page}
                </button>
              ))}
              <button
                disabled={selection.currentPage === selection.pageCount}
                onClick={() => changePage(selection.currentPage + 1)}
                aria-label="Halaman berikutnya"
              >
                <Icon name="chevron" />
              </button>
            </nav>
          </>
        ) : (
          <Feedback
            title="Belum ketemu yang pas?"
            message="Coba kata kunci lain atau jelajahi semua kategori untuk menemukan favoritmu."
            action={<Button onClick={() => setParams({})}>Lihat semua produk</Button>}
          />
        )}
      </section>
      <section className={styles.bottomBanner}>
        <div>
          <span className="eyebrow">SESUAI SELERA. SESUAI KESEHARIAN.</span>
          <h2>Lengkapi kebutuhan harianmu.</h2>
          <p>Temukan perlengkapan elektronik yang sesuai kebutuhanmu.</p>
        </div>
        <Button
          to="/?category=electronics"
          variant="dark"
          onClick={() => document.getElementById('catalog')?.scrollIntoView()}
        >
          Jelajahi elektronik
        </Button>
      </section>
    </div>
  )
}

export function CatalogPage() {
  const [params] = useSearchParams()
  const category = params.get('category') || ''
  return <CatalogContent key={category} category={category} />
}
