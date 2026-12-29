import { useEffect } from 'react'

import { Toast } from '@/common/constants/toast'

export function useToastAction(message: string, onClose?: () => void) {
  useEffect(() => {
    if (message === '') return

    const timer = window.setTimeout(() => onClose?.(), Toast.DURATION_MS)
    return () => window.clearTimeout(timer)
  }, [message, onClose])

  return { toastProps: { hidden: message === '' } }
}
