import { Link } from 'react-router-dom'
import styles from './Ui.module.css'

export function Button({ to, variant = 'primary', className = '', children, ...props }) {
  const classes = `${styles.button} ${styles[variant]} ${className}`
  return to !== undefined ? (
    <Link to={to} className={classes} {...props}>
      {children}
    </Link>
  ) : (
    <button type="button" className={classes} {...props}>
      {children}
    </button>
  )
}
