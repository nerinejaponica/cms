import type { ReactNode } from 'react'
import { Navigate, Outlet } from 'react-router'

import { RoutePath } from '@/common/constants/route-path'
import { SessionStatus } from '@/common/constants/session-status'
import { useSession } from '@/components/atoms/session-provider/action'

export function useProtectedLayoutAction() {
  const { status, retry } = useSession()

  let content: ReactNode = null
  if (status === SessionStatus.AUTHENTICATED) content = <Outlet />
  if (status === SessionStatus.UNAUTHENTICATED) {
    content = <Navigate to={RoutePath.LOGIN} replace />
  }

  return {
    checkingProps: { hidden: status !== SessionStatus.LOADING },
    unavailableProps: { hidden: status !== SessionStatus.UNAVAILABLE },
    onRetry: retry,
    content,
  }
}
