import { createPortal } from 'react-dom'

import { IconPath } from '@/common/constants/icon-path'
import { ToastLabel } from '@/common/constants/label/toast'
import Icon from '@/components/atoms/icon'

import { useToastAction } from './action'
import styles from './styles.module.css'

export type ToastMessageProps = {
  message: string
  onClose?: () => void
}

export default function ToastMessage({ message, onClose }: ToastMessageProps) {
  const { toastProps } = useToastAction(message, onClose)

  return createPortal(
    <div className={styles.toast} {...toastProps}>
      <span className={styles.badge}>
        <Icon path={IconPath.CLOSE} />
      </span>
      <p role="alert" className={styles.message}>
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
