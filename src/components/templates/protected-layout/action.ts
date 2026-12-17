import { SessionStatus } from '@/common/constants/session-status'
import { useSession } from '@/components/atoms/session-provider/action'

export function useProtectedLayoutAction() {
  const { status } = useSession()

  return {
    isLoading: status === SessionStatus.LOADING,
    isUnauthenticated: status === SessionStatus.UNAUTHENTICATED,
  }
}
