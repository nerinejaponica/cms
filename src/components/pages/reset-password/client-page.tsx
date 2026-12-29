import ResetPasswordCard from '@/components/organisms/reset-password-card'
import AuthContent from '@/components/templates/auth-content'

import { useResetPasswordClientPageAction } from './client-page-action'

export default function ResetPasswordClientPage() {
  const action = useResetPasswordClientPageAction()

  return (
    <AuthContent>
      <ResetPasswordCard
        onSubmit={action.onSubmit}
        message={action.message}
        onMessageClose={action.onMessageClose}
        loading={action.loading}
        linkInvalid={action.linkInvalid}
        passwordFieldProps={{
          value: action.password,
          onChange: action.onPasswordChange,
          message: action.passwordError,
        }}
        confirmationFieldProps={{
          value: action.confirmation,
          onChange: action.onConfirmationChange,
          message: action.confirmationError,
        }}
      />
    </AuthContent>
  )
}
