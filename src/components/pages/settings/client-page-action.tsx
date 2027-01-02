import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'

import { ApiErrorCode } from '@/common/constants/api-error-code'
import { SettingsField } from '@/common/constants/field/settings'
import { HttpStatusCode } from '@/common/constants/http-status-code'
import { SettingsLabel } from '@/common/constants/label/settings'
import { ToastVariant } from '@/common/constants/toast'
import { ApiError } from '@/common/models/api-error'
import type { SettingsBody, SettingsValues } from '@/common/models/settings'
import { useSession } from '@/components/atoms/session-provider/action'
import { getSettings, saveSettings } from '@/data/settings/settings-api'
import { toErrorMessage } from '@/utils/error-message'
import { toFieldErrors } from '@/utils/field-errors'

const emptyValues: SettingsValues = {
  [SettingsField.TAGLINE]: '',
  [SettingsField.REPOST_NOTICE]: '',
}

function toValues({ data }: SettingsBody): SettingsValues {
  return {
    [SettingsField.TAGLINE]: data[SettingsField.TAGLINE] ?? '',
    [SettingsField.REPOST_NOTICE]: data[SettingsField.REPOST_NOTICE] ?? '',
  }
}

function toSettingsErrors(details: unknown) {
  const entries = Object.entries(toFieldErrors(details))

  return Object.fromEntries(
    entries.map(([field, message]) => [field.replace('settings.', ''), message]),
  )
}

export function useSettingsClientPageAction() {
  const { signOut } = useSession()
  const [values, setValues] = useState(emptyValues)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [variant, setVariant] = useState(ToastVariant.ERROR)
  const formRef = useRef<HTMLDivElement>(null)
  const focusInvalid = useRef(false)

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      try {
        setValues(toValues(await getSettings(controller.signal)))
      } catch (error) {
        if (controller.signal.aborted) return
        if (error instanceof ApiError && error.status === HttpStatusCode.UNAUTHORIZED) {
          signOut()
          return
        }

        setLoadError(toErrorMessage(error))
      }

      setLoading(false)
    }

    void load()

    return () => controller.abort()
  }, [signOut])

  useEffect(() => {
    if (!focusInvalid.current) return

    focusInvalid.current = false
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [errors])

  function showError(text: string) {
    setVariant(ToastVariant.ERROR)
    setMessage(text)
  }

  function showSaveError(error: unknown) {
    if (!(error instanceof ApiError)) {
      showError(toErrorMessage(error))
      return
    }

    if (error.status === HttpStatusCode.UNAUTHORIZED) {
      signOut()
      return
    }

    if (error.code !== ApiErrorCode.VALIDATION_FAILED) {
      showError(error.message)
      return
    }

    const fieldErrors = toSettingsErrors(error.details)

    if (!Object.values<string>(SettingsField).some((field) => field in fieldErrors)) {
      showError(error.message)
      return
    }

    focusInvalid.current = true
    setErrors(fieldErrors)
  }

  const onChange = (field: SettingsField, value: string) => {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: '' }))
  }

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSaving(true)
    setMessage('')
    setErrors({})

    try {
      setValues(toValues(await saveSettings(values)))
      setVariant(ToastVariant.SUCCESS)
      setMessage(SettingsLabel.SAVED)
    } catch (error) {
      showSaveError(error)
    }

    setSaving(false)
  }

  const onMessageClose = useCallback(() => setMessage(''), [])

  let submitLabel = SettingsLabel.SAVE
  if (saving) submitLabel = SettingsLabel.SAVING

  return {
    toastProps: { message, variant, onClose: onMessageClose },
    formProps: { values, errors, saving, submitLabel, onChange, onSubmit },
    formWrapperProps: { ref: formRef, hidden: loading || loadError !== '' },
    loadingProps: { hidden: !loading },
    failedProps: {
      hidden: loadError === '',
      title: loadError,
      titleRole: 'alert',
      description: SettingsLabel.LOAD_FAILED_DESCRIPTION,
    },
  }
}
