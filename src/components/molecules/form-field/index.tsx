import type { ReactNode } from 'react'

import styles from './styles.module.css'

export type FormFieldProps = {
  id: string
  label: string
  message?: string
  messageProps: { id: string; hidden: boolean }
  hint?: string
  children: ReactNode
}

export default function FormField({
  id,
  label,
  message,
  messageProps,
  hint,
  children,
}: FormFieldProps) {
  return (
    <div className={styles.row}>
      <div className={styles.info}>
        <label className={styles.label} htmlFor={id}>
          {label}
        </label>
        <p className={styles.hint}>{hint}</p>
      </div>
      <div className={styles.control}>
        {children}
        <p className={styles.message} role="alert" {...messageProps}>
          {message}
        </p>
      </div>
    </div>
  )
}
