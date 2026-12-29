import { useEffect, useCallback, useState, type ChangeEvent, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router'

import { ApiErrorCode } from '@/common/constants/api-error-code'
import { LoginField } from '@/common/constants/field/login'
import { RoutePath } from '@/common/constants/route-path'
import { SessionStatus } from '@/common/constants/session-status'
import { ApiError } from '@/common/models/api-error'
import { useSession } from '@/components/atoms/session-provider/action'
import { login } from '@/data/auth/auth-api'
import { toErrorMessage } from '@/utils/error-message'
import { toFieldErrors } from '@/utils/field-errors'

export function useLoginClientPageAction() {
  const navigate = useNavigate()
  const location = useLocation()
  const { status, signIn } = useSession()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [emailError, setEmailError] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const passwordReset = location.state?.passwordReset === true

  useEffect(() => {
    if (status === SessionStatus.AUTHENTICATED) navigate(RoutePath.HOME, { replace: true })
  }, [status, navigate])

  const onMessageClose = useCallback(() => setMessage(''), [])

  const onNoticeClose = useCallback(() => navigate(RoutePath.LOGIN, { replace: true }), [navigate])

  const onEmailChange = (event: ChangeEvent<HTMLInputElement>) => {
    setEmail(event.currentTarget.value)
    setEmailError('')
    setMessage('')
  }

  const onPasswordChange = (event: ChangeEvent<HTMLInputElement>) => {
    setPassword(event.currentTarget.value)
    setPasswordError('')
    setMessage('')
  }

  const showError = (error: unknown) => {
    const isValidation = error instanceof ApiError && error.code === ApiErrorCode.VALIDATION_FAILED
    if (!isValidation) {
      setMessage(toErrorMessage(error))
      return
    }

    const fieldErrors = toFieldErrors(error.details)
    setEmailError(fieldErrors[LoginField.EMAIL] ?? '')
    setPasswordError(fieldErrors[LoginField.PASSWORD] ?? '')
  }

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (passwordReset) onNoticeClose()
    setLoading(true)
    setMessage('')
    setEmailError('')
    setPasswordError('')

    try {
      const session = await login({ email, password })
      signIn(session.admin)
    } catch (error) {
      showError(error)
    }

    setLoading(false)
  }

  return {
    passwordReset,
    onNoticeClose,
    email,
    password,
    emailError,
    passwordError,
    message,
    onMessageClose,
    loading,
    onEmailChange,
    onPasswordChange,
    onSubmit,
  }
}
