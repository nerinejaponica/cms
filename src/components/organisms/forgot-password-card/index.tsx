import type { FormHTMLAttributes } from 'react'
import { Link } from 'react-router'

import { ForgotPasswordField } from '@/common/constants/field/forgot-password'
import { IconPath } from '@/common/constants/icon-path'
import { ForgotPasswordLabel } from '@/common/constants/label/forgot-password'
import { RoutePath } from '@/common/constants/route-path'
import type { FieldProps } from '@/common/models/field'
import Button from '@/components/atoms/button'
import Icon from '@/components/atoms/icon'
import AuthCard from '@/components/molecules/auth-card'
import InputFieldMessage from '@/components/molecules/input-field-message'

import { getForgotPasswordCardAction } from './action'
import styles from './styles.module.css'

export type ForgotPasswordCardProps = FormHTMLAttributes<HTMLFormElement> & {
  emailFieldProps?: FieldProps
  loading?: boolean
  sent?: boolean
  message?: string
  onMessageClose?: () => void
}

export default function ForgotPasswordCard({
  emailFieldProps,
  loading = false,
  sent = false,
  message = '',
  onMessageClose,
  ...props
}: ForgotPasswordCardProps) {
  const { buttonLabel, fieldsProps, sentProps, backProps } = getForgotPasswordCardAction(
    loading,
    sent,
  )

  return (
    <AuthCard
      title={ForgotPasswordLabel.TITLE}
      description={ForgotPasswordLabel.DESCRIPTION}
      hideHeading={sent}
      message={message}
      onMessageClose={onMessageClose}
      {...props}
    >
      <div className={styles.fields} {...fieldsProps}>
        <InputFieldMessage
          id={ForgotPasswordField.EMAIL}
          name={ForgotPasswordField.EMAIL}
          type="email"
          autoComplete="username"
          label={ForgotPasswordLabel.EMAIL}
          placeholder={ForgotPasswordLabel.EMAIL}
          hideLabel
          {...emailFieldProps}
        />
        <Button type="submit" loading={loading}>
          {buttonLabel}
        </Button>
      </div>
      <div className={styles.sent} {...sentProps}>
        <span className={styles.badge}>
          <Icon path={IconPath.CHECK} />
        </span>
        <p className={styles.text} role="status">
          {ForgotPasswordLabel.SENT}
        </p>
      </div>
      <Link className={styles.back} to={RoutePath.LOGIN} {...backProps}>
        {ForgotPasswordLabel.BACK}
      </Link>
    </AuthCard>
  )
}
