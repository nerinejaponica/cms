import { Outlet } from 'react-router'

import { AccountLabel } from '@/common/constants/label/account'
import Button from '@/components/atoms/button'
import SidebarNav from '@/components/organisms/sidebar-nav'

import { useAdminLayoutAction } from './action'
import styles from './styles.module.css'

export default function AdminLayout() {
  const action = useAdminLayoutAction()

  return (
    <div className={styles.layout}>
      <aside className={styles.sidebar}>
        <SidebarNav />
        <div className={styles.account}>
          {action.hasMessage && (
            <p role="alert" className={styles.message}>
              {action.message}
            </p>
          )}
          <Button type="button" loading={action.loading} onClick={action.onLogout}>
            {AccountLabel.LOGOUT}
          </Button>
        </div>
      </aside>
      <div>
        <Outlet />
      </div>
    </div>
  )
}
