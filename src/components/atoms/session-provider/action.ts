import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

import { HttpStatusCode } from '@/common/constants/http-status-code'
import { Message } from '@/common/constants/message'
import { SessionStatus } from '@/common/constants/session-status'
import type { Admin } from '@/common/models/admin'
import { ApiError } from '@/common/models/api-error'
import { getSession } from '@/data/auth/auth-api'

export type SessionContextValue = {
  status: SessionStatus
  admin: Admin | null
  signIn: (admin: Admin) => void
  signOut: () => void
  retry: () => void
}

export const SessionContext = createContext<SessionContextValue | null>(null)

export function useSessionProvider(): SessionContextValue {
  const [status, setStatus] = useState(SessionStatus.LOADING)
  const [admin, setAdmin] = useState<Admin | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    function showSessionError(error: unknown) {
      if (error instanceof ApiError && error.status === HttpStatusCode.UNAUTHORIZED) {
        setStatus(SessionStatus.UNAUTHENTICATED)
        return
      }

      setStatus(SessionStatus.UNAVAILABLE)
    }

    async function checkSession() {
      try {
        const session = await getSession(controller.signal)
        setAdmin(session.admin)
        setStatus(SessionStatus.AUTHENTICATED)
      } catch (error) {
        if (controller.signal.aborted) return
        showSessionError(error)
      }
    }

    void checkSession()

    return () => controller.abort()
  }, [attempt])

  const signIn = useCallback((nextAdmin: Admin) => {
    setAdmin(nextAdmin)
    setStatus(SessionStatus.AUTHENTICATED)
  }, [])

  const signOut = useCallback(() => {
    setAdmin(null)
    setStatus(SessionStatus.UNAUTHENTICATED)
  }, [])

  const retry = useCallback(() => {
    setStatus(SessionStatus.LOADING)
    setAttempt((current) => current + 1)
  }, [])

  return useMemo(
    () => ({ status, admin, signIn, signOut, retry }),
    [status, admin, signIn, signOut, retry],
  )
}

export function useSession(): SessionContextValue {
  const value = useContext(SessionContext)
  if (value === null) throw new Error(Message.SESSION_PROVIDER_MISSING)

  return value
}
