import { useState } from 'react'
import { Icon } from './Icon.jsx'
import styles from './Ui.module.css'

export function ProductImage({ src, alt, className = '', eager = false }) {
  const [failedSrc, setFailedSrc] = useState(null)
  if (!src || failedSrc === src)
    return (
      <div className={`${styles.imageFallback} ${className}`} role="img" aria-label={alt}>
        <Icon name="bag" size={40} />
        <span>Gambar belum tersedia</span>
      </div>
    )
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailedSrc(src)}
    />
  )
}
