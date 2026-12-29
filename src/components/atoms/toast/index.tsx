import { createPortal } from 'react-dom'

import { IconPath } from '@/common/constants/icon-path'
import { ToastLabel } from '@/common/constants/label/toast'
import { ToastVariant } from '@/common/constants/toast'
import Icon from '@/components/atoms/icon'

import { useToastAction } from './action'
import styles from './styles.module.css'

export type ToastMessageProps = {
  message: string
  variant?: ToastVariant
  onClose?: () => void
}

export default function ToastMessage({
  message,
  variant = ToastVariant.ERROR,
  onClose,
}: ToastMessageProps) {
  const { iconPath, role, toastProps } = useToastAction(message, variant, onClose)

  return createPortal(
    <div className={styles.toast} {...toastProps}>
      <span className={styles.badge}>
        <Icon path={iconPath} />
      </span>
      <p role={role} className={styles.message}>
        {message}
      </p>
      <button
        type="button"
        className={styles.close}
        aria-label={ToastLabel.CLOSE}
        onClick={onClose}
      >
        <Icon path={IconPath.CLOSE} />
      </button>
    </div>,
    document.body,
  )
}
