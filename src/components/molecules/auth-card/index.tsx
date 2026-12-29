import type { FormHTMLAttributes } from 'react'

import logo from '/favicon.svg'

import ToastMessage from '@/components/atoms/toast'

import { getAuthCardAction } from './action'
import styles from './styles.module.css'

export type AuthCardProps = FormHTMLAttributes<HTMLFormElement> & {
  title: string
  description: string
  hideHeading?: boolean
  message?: string
  onMessageClose?: () => void
}

export default function AuthCard({
  title,
  description,
  hideHeading = false,
  message = '',
  onMessageClose,
  children,
  ...props
}: AuthCardProps) {
  const { headingProps } = getAuthCardAction(hideHeading)

  return (
    <form className={styles.card} noValidate {...props}>
      <header className={styles.header} {...headingProps}>
        <img className={styles.logo} src={logo} alt="" />
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.description}>{description}</p>
      </header>
      <ToastMessage message={message} onClose={onMessageClose} />
      {children}
    </form>
  )
}
