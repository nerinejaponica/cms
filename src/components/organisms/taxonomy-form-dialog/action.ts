import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'

import { ApiErrorCode } from '@/common/constants/api-error-code'
import { TaxonomyField } from '@/common/constants/field/taxonomy'
import { HttpStatusCode } from '@/common/constants/http-status-code'
import { TaxonomyLabel } from '@/common/constants/label/taxonomy'
import { SourceKind, TaxonomyKind } from '@/common/constants/taxonomy'
import { ApiError } from '@/common/models/api-error'
import type { TaxonomyInput, TaxonomyItem } from '@/common/models/taxonomy'
import { useSession } from '@/components/atoms/session-provider/action'
import { getInputFieldMessageAction } from '@/components/molecules/input-field-message/action'
import { createTaxonomy, updateTaxonomy } from '@/data/taxonomy/taxonomy-api'
import { toErrorMessage } from '@/utils/error-message'
import { toFieldErrors } from '@/utils/field-errors'
import { toSlug } from '@/utils/slug'

export type TaxonomyTarget = { kind: TaxonomyKind; item?: TaxonomyItem }

type Values = Record<TaxonomyField, string>
type ControlEvent = ChangeEvent<HTMLInputElement | HTMLSelectElement>

const emptyValues: Values = {
  name: '',
  name_ja: '',
  name_romaji: '',
  slug: '',
  kind: SourceKind.ANIME,
}

const titles = {
  [TaxonomyKind.ARTISTS]: [TaxonomyLabel.ADD_ARTIST, TaxonomyLabel.EDIT_ARTIST],
  [TaxonomyKind.SOURCES]: [TaxonomyLabel.ADD_SOURCE, TaxonomyLabel.EDIT_SOURCE],
  [TaxonomyKind.TAGS]: [TaxonomyLabel.ADD_TAG, TaxonomyLabel.EDIT_TAG],
}

function toValues(item?: TaxonomyItem): Values {
  const values = { ...emptyValues }
  if (item === undefined) return values

  for (const [key, value] of Object.entries(item)) {
    if (key in values) values[key as TaxonomyField] = String(value ?? '')
  }

  return values
}

function toInput(kind: TaxonomyKind, values: Values): TaxonomyInput {
  const artist = {
    slug: values.slug,
    name_ja: values.name_ja,
    name_romaji: values.name_romaji.trim() || null,
  }

  switch (kind) {
    case TaxonomyKind.ARTISTS:
      return artist
    case TaxonomyKind.SOURCES:
      return { ...artist, kind: values.kind }
    case TaxonomyKind.TAGS:
      return { slug: values.slug, name: values.name }
  }
}

export function useTaxonomyFormDialogAction(
  target: TaxonomyTarget | null,
  onClose: () => void,
  onSaved: (kind: TaxonomyKind, item: TaxonomyItem) => void,
) {
  const { signOut } = useSession()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [values, setValues] = useState(() => toValues(target?.item))
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)
  const [slugTouched, setSlugTouched] = useState(target?.item !== undefined)
  const focusInvalid = useRef(false)

  useEffect(() => {
    if (target === null) {
      dialogRef.current?.close()
      return
    }

    dialogRef.current?.showModal()
  }, [target])

  useEffect(() => {
    if (!focusInvalid.current) return

    focusInvalid.current = false
    dialogRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [errors])

  function change(field: TaxonomyField, value: string) {
    setErrors((current) => ({ ...current, [field]: '', slug: '' }))
    setValues((current) => {
      const next = { ...current, [field]: value }
      if (field === TaxonomyField.SLUG || slugTouched) return next

      return { ...next, slug: toSlug(next.name || next.name_romaji || next.name_ja) }
    })
    if (field === TaxonomyField.SLUG) setSlugTouched(true)
  }

  function showError(error: unknown) {
    if (!(error instanceof ApiError)) {
      setMessage(toErrorMessage(error))
      return
    }
    if (error.status === HttpStatusCode.UNAUTHORIZED) {
      signOut()
      return
    }

    let fieldErrors = toFieldErrors(error.details)
    if (error.code === ApiErrorCode.SLUG_TAKEN) fieldErrors = { slug: error.message }
    if (Object.keys(fieldErrors).length === 0) {
      setMessage(error.message)
      return
    }

    focusInvalid.current = true
    setErrors(fieldErrors)
  }

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (target === null) return

    const { kind, item } = target
    setSaving(true)
    setMessage('')
    setErrors({})

    try {
      const input = toInput(kind, values)
      let save = () => createTaxonomy(kind, input)
      if (item !== undefined) save = () => updateTaxonomy(kind, item.id, input)

      onSaved(kind, await save())
    } catch (error) {
      showError(error)
    }

    setSaving(false)
  }

  function toField(field: TaxonomyField, label: TaxonomyLabel, placeholder?: TaxonomyLabel) {
    return {
      id: `taxonomy-${field}`,
      name: field,
      label,
      placeholder,
      message: errors[field] ?? '',
      value: values[field],
      onChange: (event: ControlEvent) => change(field, event.currentTarget.value),
    }
  }

  const onCancel = (event: { preventDefault: () => void }) => {
    if (!saving) return

    event.preventDefault()
  }

  const kind = target?.kind ?? TaxonomyKind.ARTISTS
  const [addTitle, editTitle] = titles[kind]
  let title = addTitle
  if (target?.item !== undefined) title = editTitle
  let submitLabel = TaxonomyLabel.SAVE
  if (saving) submitLabel = TaxonomyLabel.SAVING
  const kindMessage = getInputFieldMessageAction('taxonomy-kind', errors.kind ?? '')

  return {
    dialogProps: { ref: dialogRef, onCancel, onClose },
    title,
    saving,
    submitLabel,
    message,
    messageProps: { hidden: message === '' },
    onSubmit,
    name: toField(TaxonomyField.NAME, TaxonomyLabel.NAME),
    nameJa: toField(TaxonomyField.NAME_JA, TaxonomyLabel.NAME_JA),
    nameRomaji: toField(TaxonomyField.NAME_ROMAJI, TaxonomyLabel.NAME_ROMAJI),
    slug: toField(TaxonomyField.SLUG, TaxonomyLabel.SLUG, TaxonomyLabel.SLUG_PLACEHOLDER),
    nameProps: { hidden: kind !== TaxonomyKind.TAGS },
    japaneseProps: { hidden: kind === TaxonomyKind.TAGS },
    kindProps: { hidden: kind !== TaxonomyKind.SOURCES },
    kindControl: toField(TaxonomyField.KIND, TaxonomyLabel.KIND),
    kindMessage,
    kindError: errors.kind ?? '',
    kindOptions: Object.values(SourceKind),
  }
}
