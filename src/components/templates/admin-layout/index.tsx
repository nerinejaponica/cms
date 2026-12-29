import { Outlet } from 'react-router'

import SidebarNav from '@/components/organisms/sidebar-nav'

import styles from './styles.module.css'

export default function AdminLayout() {
  return (
    <div className={styles.layout}>
      <aside className={styles.sidebar}>
        <SidebarNav />
      </aside>
      <div>
        <Outlet />
      </div>
    </div>
  )
}
