import { Navigate, Outlet } from 'react-router'

import { Message } from '@/common/constants/message'
import { RoutePath } from '@/common/constants/route-path'

import { useProtectedLayoutAction } from './action'
import styles from './styles.module.css'

export default function ProtectedLayout() {
  const { isLoading, isUnauthenticated } = useProtectedLayoutAction()

  if (isLoading) {
    return (
      <p role="status" className={styles.checking}>
        {Message.SESSION_CHECKING}
      </p>
    )
  }
  if (isUnauthenticated) return <Navigate to={RoutePath.LOGIN} replace />

  return <Outlet />
}
