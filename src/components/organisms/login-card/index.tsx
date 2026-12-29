import type { FormHTMLAttributes } from 'react'
import { Link } from 'react-router'

import { LoginField } from '@/common/constants/field/login'
import { LoginLabel } from '@/common/constants/label/login'
import { RoutePath } from '@/common/constants/route-path'
import { ToastVariant } from '@/common/constants/toast'
import type { FieldProps } from '@/common/models/field'
import Button from '@/components/atoms/button'
import PasswordInput from '@/components/atoms/password-input'
import ToastMessage from '@/components/atoms/toast'
import AuthCard from '@/components/molecules/auth-card'
import InputFieldMessage from '@/components/molecules/input-field-message'

import { getLoginCardAction } from './action'
import styles from './styles.module.css'

export type LoginCardProps = FormHTMLAttributes<HTMLFormElement> & {
  emailFieldProps?: FieldProps
  passwordFieldProps?: FieldProps
  loading?: boolean
  message?: string
  passwordReset?: boolean
  onMessageClose?: () => void
  onNoticeClose?: () => void
}

export default function LoginCard({
  emailFieldProps,
  passwordFieldProps,
  loading = false,
  message = '',
  passwordReset = false,
  onMessageClose,
  onNoticeClose,
  ...props
}: LoginCardProps) {
  const { buttonLabel, notice } = getLoginCardAction(loading, passwordReset)

  return (
    <AuthCard
      title={LoginLabel.TITLE}
      description={LoginLabel.DESCRIPTION}
      message={message}
      onMessageClose={onMessageClose}
      {...props}
    >
      <ToastMessage message={notice} variant={ToastVariant.SUCCESS} onClose={onNoticeClose} />
      <InputFieldMessage
        id={LoginField.EMAIL}
        name={LoginField.EMAIL}
        type="email"
        autoComplete="username"
        label={LoginLabel.EMAIL}
        placeholder={LoginLabel.EMAIL}
        hideLabel
        {...emailFieldProps}
      />
      <InputFieldMessage
        id={LoginField.PASSWORD}
        name={LoginField.PASSWORD}
        autoComplete="current-password"
        label={LoginLabel.PASSWORD}
        placeholder={LoginLabel.PASSWORD}
        hideLabel
        control={PasswordInput}
        {...passwordFieldProps}
      />
      <Link className={styles.forgot} to={RoutePath.FORGOT_PASSWORD}>
        {LoginLabel.FORGOT_PASSWORD}
      </Link>
      <Button type="submit" loading={loading}>
        {buttonLabel}
      </Button>
    </AuthCard>
  )
}
