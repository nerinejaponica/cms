import { Outlet } from 'react-router'

import logo from '/favicon.svg'
import spiderLily from '/spider-lily.svg'

import { IconPath } from '@/common/constants/icon-path'
import { AccountLabel } from '@/common/constants/label/account'
import { NavigationLabel } from '@/common/constants/label/navigation'
import Button from '@/components/atoms/button'
import Icon from '@/components/atoms/icon'
import ToastMessage from '@/components/atoms/toast'
import SidebarNav from '@/components/organisms/sidebar-nav'

import { useAdminLayoutAction } from './action'
import styles from './styles.module.css'

export default function AdminLayout() {
  const action = useAdminLayoutAction()

  return (
    <div className={styles.layout}>
      <header className={styles.bar} inert={action.isNavOpen}>
        <button
          ref={action.menuButtonRef}
          type="button"
          className={styles.toggle}
          aria-label={NavigationLabel.OPEN_MENU}
          aria-expanded={action.isNavOpen}
          aria-controls="admin-sidebar"
          onClick={action.openNav}
        >
          <Icon path={IconPath.MENU} />
        </button>
      </header>
      <div className={styles.backdrop} aria-hidden="true" {...action.backdropProps} />
      <aside id="admin-sidebar" className={styles.sidebar} data-open={action.isNavOpen}>
        <button
          ref={action.closeButtonRef}
          type="button"
          className={`${styles.toggle} ${styles.close}`}
          aria-label={NavigationLabel.CLOSE_MENU}
          onClick={action.closeNav}
        >
          <Icon path={IconPath.CLOSE} />
        </button>
        <p className={styles.brand}>
          <img className={styles.logo} src={logo} alt="" />
          <span className={styles.label}>{NavigationLabel.BRAND}</span>
        </p>
        <SidebarNav onNavigate={action.closeNav} />
        <div className={styles.account}>
          <ToastMessage message={action.message} onClose={action.onMessageClose} />
          <Button
            type="button"
            className={styles.logout}
            title={AccountLabel.LOGOUT}
            loading={action.loading}
            onClick={action.onLogout}
          >
            <Icon path={IconPath.LOGOUT} />
            <span className={styles.label}>{AccountLabel.LOGOUT}</span>
          </Button>
        </div>
        <img className={styles.illustration} src={spiderLily} alt="" />
      </aside>
      <div className={styles.panel} inert={action.isNavOpen}>
        <Outlet key={action.pageKey} />
      </div>
    </div>
  )
}
