import { useEffect } from 'react'

import { IconPath } from '@/common/constants/icon-path'
import { Toast, ToastVariant } from '@/common/constants/toast'

export function useToastAction(message: string, variant: ToastVariant, onClose?: () => void) {
  useEffect(() => {
    if (message === '') return

    const timer = window.setTimeout(() => onClose?.(), Toast.DURATION_MS)
    return () => window.clearTimeout(timer)
  }, [message, onClose])

  let iconPath = IconPath.CLOSE
  let role = 'alert'
  if (variant === ToastVariant.SUCCESS) {
    iconPath = IconPath.CHECK
    role = 'status'
  }

  return { iconPath, role, toastProps: { hidden: message === '', 'data-variant': variant } }
}
