import type { ReactNode } from 'react'

import { SessionContext, useSessionProvider } from './action'

export type SessionProviderProps = {
  children: ReactNode
}

export default function SessionProvider({ children }: SessionProviderProps) {
  const value = useSessionProvider()

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}
