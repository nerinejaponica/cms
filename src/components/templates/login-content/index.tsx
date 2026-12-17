import LoginCard, { type LoginCardProps } from '@/components/organisms/login-card'

import styles from './styles.module.css'

export type LoginContentProps = LoginCardProps

export default function LoginContent(props: LoginContentProps) {
  return (
    <main className={styles.content}>
      <LoginCard {...props} />
    </main>
  )
}
