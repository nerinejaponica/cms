import type { HTMLAttributes } from 'react'

import illustration from '/spider-lily.svg'

import styles from './styles.module.css'

export type EmptyStateProps = HTMLAttributes<HTMLDivElement> & {
  title: string
  description: string
  titleRole?: string
}

export default function EmptyState({ title, description, titleRole, ...props }: EmptyStateProps) {
  return (
    <div className={styles.empty} {...props}>
      <div className={styles.frame} aria-hidden="true">
        <div className={styles.stamp}>
          <div className={styles.picture}>
            <img className={styles.illustration} src={illustration} alt="" />
          </div>
        </div>
      </div>
      <p className={styles.title} role={titleRole}>
        {title}
      </p>
      <p className={styles.description}>{description}</p>
    </div>
  )
}
