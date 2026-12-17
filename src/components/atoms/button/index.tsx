import type { ButtonHTMLAttributes } from 'react'

import { getButtonAction } from './action'
import styles from './styles.module.css'

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  loading?: boolean
}

export default function Button({
  loading = false,
  disabled = false,
  className = '',
  children,
  ...props
}: ButtonProps) {
  const { isDisabled } = getButtonAction(loading, disabled)

  return (
    <button
      className={`${styles.button} ${className}`.trim()}
      disabled={isDisabled}
      aria-busy={loading}
      {...props}
    >
      {children}
    </button>
  )
}
