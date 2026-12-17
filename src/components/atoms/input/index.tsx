import type { InputHTMLAttributes } from 'react'

import styles from './styles.module.css'

export type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  invalid?: boolean
}

export default function Input({ invalid = false, className = '', ...props }: InputProps) {
  return (
    <input className={`${styles.input} ${className}`.trim()} aria-invalid={invalid} {...props} />
  )
}
