import { Button } from './Button.jsx'
import { Icon } from './Icon.jsx'
import styles from './Ui.module.css'

export function Feedback({ title, message, onRetry, action, error = false }) {
  return (
    <div className={styles.feedback} role={error ? 'alert' : 'status'}>
      <span className={styles.feedbackIcon}>
        <Icon name={error ? 'close' : 'search'} size={28} />
      </span>
      <h2>{title}</h2>
      <p>{message}</p>
      {onRetry && <Button onClick={onRetry}>Coba lagi</Button>}
      {action}
    </div>
  )
}
export function ProductSkeletons() {
  return (
    <div className={styles.skeletonGrid} role="status" aria-label="Memuat produk">
      {Array.from({ length: 8 }, (_, index) => (
        <div className={styles.skeleton} key={index}>
          <div />
          <span />
          <span />
        </div>
      ))}
      <span className="sr-only">Sedang memuat produk…</span>
    </div>
  )
}
