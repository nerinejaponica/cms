import type { ReactNode } from 'react'

import styles from './styles.module.css'

export type AuthContentProps = {
  children: ReactNode
}

export default function AuthContent({ children }: AuthContentProps) {
  return <main className={styles.content}>{children}</main>
}
