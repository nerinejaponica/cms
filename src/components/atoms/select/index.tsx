import type { SelectHTMLAttributes } from 'react'

import styles from './styles.module.css'

export type SelectProps = SelectHTMLAttributes<HTMLSelectElement>

export default function Select(props: SelectProps) {
  return <select className={styles.select} {...props} />
}
