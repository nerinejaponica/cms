import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'

import { Breakpoint } from '@/common/constants/breakpoint'
import { useSession } from '@/components/atoms/session-provider/action'
import { logout } from '@/data/auth/auth-api'
import { toErrorMessage } from '@/utils/error-message'

export function useAdminLayoutAction() {
  const { signOut } = useSession()
  const { pathname } = useLocation()
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [isNavOpen, setIsNavOpen] = useState(false)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  const onMessageClose = useCallback(() => setMessage(''), [])
  const openNav = () => setIsNavOpen(true)
  const closeNav = () => setIsNavOpen(false)

  useEffect(() => {
    if (!isNavOpen) return

    const menuButton = menuButtonRef.current
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeNav()
    }
    const onResize = () => {
      if (window.innerWidth >= Breakpoint.DESKTOP_NAV_MIN_WIDTH) closeNav()
    }

    closeButtonRef.current?.focus()
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('resize', onResize)

    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('resize', onResize)
      menuButton?.focus()
    }
  }, [isNavOpen])

  const onLogout = async () => {
    setLoading(true)
    setMessage('')

    try {
      await logout()
      signOut()
    } catch (error) {
      setMessage(toErrorMessage(error))
    }

    setLoading(false)
  }

  return {
    pageKey: pathname,
    message,
    onMessageClose,
    loading,
    onLogout,
    isNavOpen,
    openNav,
    closeNav,
    backdropProps: { hidden: !isNavOpen, onClick: closeNav },
    menuButtonRef,
    closeButtonRef,
  }
}
