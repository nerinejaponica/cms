import { useCallback, useState, type ChangeEvent, type FormEvent } from 'react'

import { ApiErrorCode } from '@/common/constants/api-error-code'
import { ForgotPasswordField } from '@/common/constants/field/forgot-password'
import { ApiError } from '@/common/models/api-error'
import { forgotPassword } from '@/data/auth/auth-api'
import { toErrorMessage } from '@/utils/error-message'
import { toFieldErrors } from '@/utils/field-errors'

export function useForgotPasswordClientPageAction() {
  const [email, setEmail] = useState('')
  const [emailError, setEmailError] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  const onMessageClose = useCallback(() => setMessage(''), [])

  const onEmailChange = (event: ChangeEvent<HTMLInputElement>) => {
    setEmail(event.currentTarget.value)
    setEmailError('')
    setMessage('')
  }

  const showError = (error: unknown) => {
    const isValidation = error instanceof ApiError && error.code === ApiErrorCode.VALIDATION_FAILED
    if (!isValidation) {
      setMessage(toErrorMessage(error))
      return
    }

    setEmailError(toFieldErrors(error.details)[ForgotPasswordField.EMAIL] ?? '')
  }

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setLoading(true)
    setMessage('')
    setEmailError('')

    try {
      await forgotPassword({ email })
      setSent(true)
    } catch (error) {
      showError(error)
    }

    setLoading(false)
  }

  return { email, emailError, message, onMessageClose, loading, sent, onEmailChange, onSubmit }
}
