import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

import { Message } from '@/common/constants/message'
import { SessionStatus } from '@/common/constants/session-status'
import type { Admin } from '@/common/models/admin'
import { getSession } from '@/data/auth/auth-api'

export type SessionContextValue = {
  status: SessionStatus
  admin: Admin | null
  signIn: (admin: Admin) => void
  signOut: () => void
}

export const SessionContext = createContext<SessionContextValue | null>(null)

export function useSessionProvider(): SessionContextValue {
  const [status, setStatus] = useState(SessionStatus.LOADING)
  const [admin, setAdmin] = useState<Admin | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    async function checkSession() {
      try {
        const session = await getSession(controller.signal)
        setAdmin(session.admin)
        setStatus(SessionStatus.AUTHENTICATED)
      } catch {
        if (controller.signal.aborted) return
        setStatus(SessionStatus.UNAUTHENTICATED)
      }
    }

    void checkSession()

    return () => controller.abort()
  }, [])

  const signIn = useCallback((nextAdmin: Admin) => {
    setAdmin(nextAdmin)
    setStatus(SessionStatus.AUTHENTICATED)
  }, [])

  const signOut = useCallback(() => {
    setAdmin(null)
    setStatus(SessionStatus.UNAUTHENTICATED)
  }, [])

  return useMemo(() => ({ status, admin, signIn, signOut }), [status, admin, signIn, signOut])
}

export function useSession(): SessionContextValue {
  const value = useContext(SessionContext)
  if (value === null) throw new Error(Message.SESSION_PROVIDER_MISSING)

  return value
}
