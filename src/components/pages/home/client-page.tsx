import { HomeLabel } from '@/common/constants/label/home'
import Button from '@/components/atoms/button'

import { useHomeClientPageAction } from './client-page-action'
import styles from './styles.module.css'

export default function HomeClientPage() {
  const action = useHomeClientPageAction()

  return (
    <main className={styles.content}>
      <h1>{HomeLabel.TITLE}</h1>
      <p>
        {HomeLabel.SIGNED_IN_AS} {action.admin?.email}
      </p>
      {action.hasMessage && <p role="alert">{action.message}</p>}
      <Button type="button" loading={action.loading} onClick={action.onLogout}>
        {HomeLabel.LOGOUT}
      </Button>
    </main>
  )
}
