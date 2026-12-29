import type { FormHTMLAttributes } from 'react'
import { Link } from 'react-router'

import { LoginField } from '@/common/constants/field/login'
import { LoginLabel } from '@/common/constants/label/login'
import { RoutePath } from '@/common/constants/route-path'
import type { FieldProps } from '@/common/models/field'
import Button from '@/components/atoms/button'
import PasswordInput from '@/components/atoms/password-input'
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
}

export default function LoginCard({
  emailFieldProps,
  passwordFieldProps,
  loading = false,
  message = '',
  passwordReset = false,
  onMessageClose,
  ...props
}: LoginCardProps) {
  const { buttonLabel, noticeProps } = getLoginCardAction(loading, passwordReset)

  return (
    <AuthCard
      title={LoginLabel.TITLE}
      description={LoginLabel.DESCRIPTION}
      message={message}
      onMessageClose={onMessageClose}
      {...props}
    >
      <p className={styles.notice} role="status" {...noticeProps}>
        {LoginLabel.PASSWORD_RESET}
      </p>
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
