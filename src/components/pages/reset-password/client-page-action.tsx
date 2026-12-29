import { useCallback, useState, type ChangeEvent, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router'

import { ApiErrorCode } from '@/common/constants/api-error-code'
import { ResetPasswordField } from '@/common/constants/field/reset-password'
import { Message } from '@/common/constants/message'
import { RoutePath } from '@/common/constants/route-path'
import { ApiError } from '@/common/models/api-error'
import { useSession } from '@/components/atoms/session-provider/action'
import { resetPassword } from '@/data/auth/auth-api'
import { toErrorMessage } from '@/utils/error-message'
import { toFieldErrors } from '@/utils/field-errors'

export function useResetPasswordClientPageAction() {
  const navigate = useNavigate()
  const { signOut } = useSession()
  const [searchParams] = useSearchParams()
  const token = searchParams.get(ResetPasswordField.TOKEN) ?? ''
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [confirmationError, setConfirmationError] = useState('')
  const [linkInvalid, setLinkInvalid] = useState(token === '')
  const [message, setMessage] = useState<string>(() => {
    if (token === '') return Message.RESET_LINK_INVALID
    return ''
  })
  const [loading, setLoading] = useState(false)

  const onMessageClose = useCallback(() => setMessage(''), [])

  const onPasswordChange = (event: ChangeEvent<HTMLInputElement>) => {
    setPassword(event.currentTarget.value)
    setPasswordError('')
    setMessage('')
  }

  const onConfirmationChange = (event: ChangeEvent<HTMLInputElement>) => {
    setConfirmation(event.currentTarget.value)
    setConfirmationError('')
    setMessage('')
  }

  const showError = (error: unknown) => {
    if (!(error instanceof ApiError)) {
      setMessage(toErrorMessage(error))
      return
    }

    if (error.code === ApiErrorCode.INVALID_RESET_LINK) {
      setLinkInvalid(true)
      setMessage(error.message)
      return
    }

    if (error.code !== ApiErrorCode.VALIDATION_FAILED) {
      setMessage(toErrorMessage(error))
      return
    }

    const fieldErrors = toFieldErrors(error.details)
    setPasswordError(fieldErrors[ResetPasswordField.PASSWORD] ?? '')
    if (!fieldErrors[ResetPasswordField.TOKEN]) return

    setLinkInvalid(true)
    setMessage(Message.RESET_LINK_INVALID)
  }

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setMessage('')
    setPasswordError('')
    setConfirmationError('')

    if (password !== confirmation) {
      setConfirmationError(Message.PASSWORD_MISMATCH)
      return
    }

    setLoading(true)

    try {
      await resetPassword({ token, password })
      signOut()
      navigate(RoutePath.LOGIN, { replace: true, state: { passwordReset: true } })
    } catch (error) {
      showError(error)
    }

    setLoading(false)
  }

  return {
    password,
    confirmation,
    passwordError,
    confirmationError,
    linkInvalid,
    message,
    loading,
    onMessageClose,
    onPasswordChange,
    onConfirmationChange,
    onSubmit,
  }
}
