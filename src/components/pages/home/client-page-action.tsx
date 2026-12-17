import { useState } from 'react'

import { useSession } from '@/components/atoms/session-provider/action'
import { logout } from '@/data/auth/auth-api'
import { toErrorMessage } from '@/utils/error-message'

export function useHomeClientPageAction() {
  const { admin, signOut } = useSession()
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const onLogout = async () => {
    setLoading(true)
    setMessage('')

    try {
      await logout()
      signOut()
    } catch (error) {
      setMessage(toErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  return { admin, message, hasMessage: message !== '', loading, onLogout }
}
