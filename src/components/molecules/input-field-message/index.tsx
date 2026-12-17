import type { ComponentType } from 'react'

import Input, { type InputProps } from '@/components/atoms/input'

import { getInputFieldMessageAction } from './action'
import styles from './styles.module.css'

export type InputFieldMessageProps = InputProps & {
  id: string
  label: string
  message?: string
  hideLabel?: boolean
  control?: ComponentType<InputProps>
}

export default function InputFieldMessage({
  id,
  label,
  message = '',
  hideLabel = false,
  control: Control = Input,
  ...props
}: InputFieldMessageProps) {
  const { messageId, hasMessage, describedBy } = getInputFieldMessageAction(id, message)

  return (
    <div className={styles.field}>
      <label className={styles.label} data-hidden={hideLabel} htmlFor={id}>
        {label}
      </label>
      <Control id={id} invalid={hasMessage} aria-describedby={describedBy} {...props} />
      {hasMessage && (
        <p className={styles.message} id={messageId} role="alert">
          {message}
        </p>
      )}
    </div>
  )
}
