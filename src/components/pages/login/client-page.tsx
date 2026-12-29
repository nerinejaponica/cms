import LoginCard from '@/components/organisms/login-card'
import AuthContent from '@/components/templates/auth-content'

import { useLoginClientPageAction } from './client-page-action'

export default function LoginClientPage() {
  const action = useLoginClientPageAction()

  return (
    <AuthContent>
      <LoginCard
        onSubmit={action.onSubmit}
        passwordReset={action.passwordReset}
        onNoticeClose={action.onNoticeClose}
        message={action.message}
        onMessageClose={action.onMessageClose}
        loading={action.loading}
        emailFieldProps={{
          value: action.email,
          onChange: action.onEmailChange,
          message: action.emailError,
        }}
        passwordFieldProps={{
          value: action.password,
          onChange: action.onPasswordChange,
          message: action.passwordError,
        }}
      />
    </AuthContent>
  )
}
