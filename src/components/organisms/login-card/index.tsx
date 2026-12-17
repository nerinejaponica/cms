import type { FormHTMLAttributes } from 'react'

import logo from '/favicon.svg'

import { LoginField } from '@/common/constants/field/login'
import { LoginLabel } from '@/common/constants/label/login'
import Button from '@/components/atoms/button'
import PasswordInput from '@/components/atoms/password-input'
import InputFieldMessage, {
  type InputFieldMessageProps,
} from '@/components/molecules/input-field-message'

import { getLoginCardAction } from './action'
import styles from './styles.module.css'

type FieldProps = Pick<InputFieldMessageProps, 'value' | 'onChange' | 'message'>

export type LoginCardProps = FormHTMLAttributes<HTMLFormElement> & {
  emailFieldProps?: FieldProps
  passwordFieldProps?: FieldProps
  loading?: boolean
  message?: string
}

export default function LoginCard({
  emailFieldProps,
  passwordFieldProps,
  loading = false,
  message = '',
  ...props
}: LoginCardProps) {
  const { buttonLabel, hasMessage } = getLoginCardAction(loading, message)

  return (
    <form className={styles.card} noValidate {...props}>
      <header className={styles.header}>
        <img className={styles.logo} src={logo} alt="" />
        <h1 className={styles.title}>{LoginLabel.TITLE}</h1>
        <p className={styles.description}>{LoginLabel.DESCRIPTION}</p>
      </header>
      {hasMessage && (
        <p className={styles.message} role="alert">
          {message}
        </p>
      )}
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
      <Button type="submit" loading={loading}>
        {buttonLabel}
      </Button>
    </form>
  )
}
