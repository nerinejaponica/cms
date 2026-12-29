import { NavLink } from 'react-router'

import { NavigationLabel } from '@/common/constants/label/navigation'

import { getSidebarNavAction } from './action'
import styles from './styles.module.css'

export default function SidebarNav() {
  const { items } = getSidebarNavAction()

  return (
    <nav aria-label={NavigationLabel.MENU}>
      <ul className={styles.list}>
        {items.map((item) => (
          <li key={item.path}>
            <NavLink to={item.path} end className={styles.link}>
              {item.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
