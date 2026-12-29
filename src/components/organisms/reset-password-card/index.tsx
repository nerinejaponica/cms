import type { FormHTMLAttributes } from 'react'
import { Link } from 'react-router'

import { ResetPasswordField } from '@/common/constants/field/reset-password'
import { ResetPasswordLabel } from '@/common/constants/label/reset-password'
import { RoutePath } from '@/common/constants/route-path'
import type { FieldProps } from '@/common/models/field'
import Button from '@/components/atoms/button'
import PasswordInput from '@/components/atoms/password-input'
import AuthCard from '@/components/molecules/auth-card'
import InputFieldMessage from '@/components/molecules/input-field-message'

import { getResetPasswordCardAction } from './action'
import styles from './styles.module.css'

export type ResetPasswordCardProps = FormHTMLAttributes<HTMLFormElement> & {
  passwordFieldProps?: FieldProps
  confirmationFieldProps?: FieldProps
  loading?: boolean
  linkInvalid?: boolean
  message?: string
  onMessageClose?: () => void
}

export default function ResetPasswordCard({
  passwordFieldProps,
  confirmationFieldProps,
  loading = false,
  linkInvalid = false,
  message = '',
  onMessageClose,
  ...props
}: ResetPasswordCardProps) {
  const { buttonLabel, description, fieldsProps, requestLinkProps } = getResetPasswordCardAction(
    loading,
    linkInvalid,
  )

  return (
    <AuthCard
      title={ResetPasswordLabel.TITLE}
      description={description}
      message={message}
      onMessageClose={onMessageClose}
      {...props}
    >
      <div className={styles.fields} {...fieldsProps}>
        <InputFieldMessage
          id={ResetPasswordField.PASSWORD}
          name={ResetPasswordField.PASSWORD}
          autoComplete="new-password"
          label={ResetPasswordLabel.PASSWORD}
          placeholder={ResetPasswordLabel.PASSWORD}
          hideLabel
          control={PasswordInput}
          {...passwordFieldProps}
        />
        <InputFieldMessage
          id={ResetPasswordField.CONFIRMATION}
          name={ResetPasswordField.CONFIRMATION}
          autoComplete="new-password"
          label={ResetPasswordLabel.CONFIRMATION}
          placeholder={ResetPasswordLabel.CONFIRMATION}
          hideLabel
          control={PasswordInput}
          {...confirmationFieldProps}
        />
        <Button type="submit" loading={loading}>
          {buttonLabel}
        </Button>
      </div>
      <Link to={RoutePath.FORGOT_PASSWORD} data-variant="button" {...requestLinkProps}>
        {ResetPasswordLabel.REQUEST_LINK}
      </Link>
      <Link to={RoutePath.LOGIN}>{ResetPasswordLabel.BACK}</Link>
    </AuthCard>
  )
}
