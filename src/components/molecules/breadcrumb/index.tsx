import { Link } from 'react-router'

import { NavigationLabel } from '@/common/constants/label/navigation'

import styles from './styles.module.css'

export type BreadcrumbProps = {
  links: { to: string; label: string; lang?: string }[]
  current: string
}

export default function Breadcrumb({ links, current }: BreadcrumbProps) {
  return (
    <nav aria-label={NavigationLabel.BREADCRUMB}>
      <ol className={styles.list}>
        {links.map((link) => (
          <li key={link.to} className={styles.item}>
            <Link className={styles.link} to={link.to} lang={link.lang}>
              {link.label}
            </Link>
          </li>
        ))}
        <li className={styles.item} aria-current="page">
          {current}
        </li>
      </ol>
    </nav>
  )
}
