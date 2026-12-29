import type { FormHTMLAttributes } from 'react'

import logo from '/favicon.svg'

import { getAuthCardAction } from './action'
import styles from './styles.module.css'

export type AuthCardProps = FormHTMLAttributes<HTMLFormElement> & {
  title: string
  description: string
  hideHeading?: boolean
  message?: string
}

export default function AuthCard({
  title,
  description,
  hideHeading = false,
  message = '',
  children,
  ...props
}: AuthCardProps) {
  const { messageProps, headingProps } = getAuthCardAction(message, hideHeading)

  return (
    <form className={styles.card} noValidate {...props}>
      <header className={styles.header} {...headingProps}>
        <img className={styles.logo} src={logo} alt="" />
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.description}>{description}</p>
      </header>
      <p className={styles.message} role="alert" {...messageProps}>
        {message}
      </p>
      {children}
    </form>
  )
}
