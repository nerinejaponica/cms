import { NavLink } from 'react-router'

import { NavigationLabel } from '@/common/constants/label/navigation'
import Icon from '@/components/atoms/icon'

import { getSidebarNavAction } from './action'
import styles from './styles.module.css'

export type SidebarNavProps = {
  onNavigate?: () => void
}

export default function SidebarNav({ onNavigate }: SidebarNavProps) {
  const { items } = getSidebarNavAction()

  return (
    <nav aria-label={NavigationLabel.MENU}>
      <ul className={styles.list}>
        {items.map((item) => (
          <li key={item.path}>
            <NavLink
              to={item.path}
              end
              className={styles.link}
              title={item.label}
              onClick={onNavigate}
            >
              <Icon path={item.icon} />
              <span className={styles.label}>{item.label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
