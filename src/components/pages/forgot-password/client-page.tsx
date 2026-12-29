import ForgotPasswordCard from '@/components/organisms/forgot-password-card'
import AuthContent from '@/components/templates/auth-content'

import { useForgotPasswordClientPageAction } from './client-page-action'

export default function ForgotPasswordClientPage() {
  const action = useForgotPasswordClientPageAction()

  return (
    <AuthContent>
      <ForgotPasswordCard
        onSubmit={action.onSubmit}
        message={action.message}
        onMessageClose={action.onMessageClose}
        loading={action.loading}
        sent={action.sent}
        emailFieldProps={{
          value: action.email,
          onChange: action.onEmailChange,
          message: action.emailError,
        }}
      />
    </AuthContent>
  )
}
