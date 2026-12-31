import { useEffect, useCallback, useRef, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router'

import { ApiErrorCode } from '@/common/constants/api-error-code'
import { SongField } from '@/common/constants/field/song'
import { HttpStatusCode } from '@/common/constants/http-status-code'
import { RelationsLabel } from '@/common/constants/label/relations'
import { SongLabel } from '@/common/constants/label/songs'
import { RoutePath } from '@/common/constants/route-path'
import { ApiError } from '@/common/models/api-error'
import type { SongKeptValues } from '@/common/models/song'
import { useSession } from '@/components/atoms/session-provider/action'
import { useSongRelationsAction } from '@/components/organisms/song-relations/action'
import { createSong, getSong, updateSong } from '@/data/songs/songs-api'
import { toErrorMessage } from '@/utils/error-message'
import { toFieldErrors } from '@/utils/field-errors'
import { emptySongFormValues, toSongFormValues, toSongInput } from '@/utils/song-form'

export function useSongFormClientPageAction() {
  const { id } = useParams()
  const isEdit = id !== undefined
  const navigate = useNavigate()
  const { signOut } = useSession()
  const [values, setValues] = useState(emptySongFormValues)
  const [kept, setKept] = useState<SongKeptValues>({ cover_url: null, media_links: {} })
  const [slugLocked, setSlugLocked] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [message, setMessage] = useState('')
  const [loadError, setLoadError] = useState('')
  const [loading, setLoading] = useState(isEdit)
  const [songTitle, setSongTitle] = useState('')
  const [saving, setSaving] = useState(false)
  const formRef = useRef<HTMLDivElement>(null)
  const focusInvalid = useRef(false)
  let songId: number | undefined
  if (isEdit && !loading && loadError === '') songId = Number(id)
  const relations = useSongRelationsAction(songId)
  const mounted = useRef(false)

  useEffect(() => {
    mounted.current = true

    return () => {
      mounted.current = false
    }
  }, [])

  useEffect(() => {
    if (id === undefined) return

    const controller = new AbortController()

    async function loadSong() {
      try {
        const song = await getSong(Number(id), controller.signal)
        setValues(toSongFormValues(song))
        setSongTitle(song.title_ja)
        setKept({ cover_url: song.cover_url, media_links: song.media_links })
        setSlugLocked(song.published_at !== null)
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

    void loadSong()

    return () => controller.abort()
  }, [id, signOut])

  useEffect(() => {
    if (!focusInvalid.current) return

    focusInvalid.current = false
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [errors])

  function showFieldErrors(fieldErrors: Record<string, string>, fallback: string) {
    if (!Object.values<string>(SongField).some((field) => field in fieldErrors)) {
      setMessage(fallback)
      return
    }

    focusInvalid.current = true
    setErrors(fieldErrors)
  }

  const onChange = (field: SongField, value: string) => {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: '' }))
  }

  function showSaveError(error: unknown) {
    if (!(error instanceof ApiError)) {
      setMessage(toErrorMessage(error))
      return
    }

    switch (error.code) {
      case ApiErrorCode.VALIDATION_FAILED:
        showFieldErrors(toFieldErrors(error.details), error.message)
        return
      case ApiErrorCode.SLUG_TAKEN:
      case ApiErrorCode.SLUG_LOCKED:
        showFieldErrors({ slug: error.message }, error.message)
        return
    }

    if (error.status === HttpStatusCode.UNAUTHORIZED) {
      signOut()
      return
    }

    setMessage(error.message)
  }

  function showRelationsError(error: unknown) {
    if (error instanceof ApiError && error.status === HttpStatusCode.UNAUTHORIZED) {
      signOut()
      return
    }

    setMessage(`${RelationsLabel.SAVE_FAILED} ${toErrorMessage(error)}`)
  }

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSaving(true)
    setMessage('')
    setErrors({})

    try {
      const input = toSongInput(values, kept)
      if (id === undefined) await createSong(input)
      if (id !== undefined) await updateSong(Number(id), input)
    } catch (error) {
      if (!mounted.current) return
      showSaveError(error)
      setSaving(false)
      return
    }

    try {
      await relations.save()
    } catch (error) {
      if (!mounted.current) return
      showRelationsError(error)
      setSaving(false)
      return
    }

    if (!mounted.current) return

    navigate(RoutePath.SONGS, { state: { notice: SongLabel.SAVED } })
  }

  const onMessageClose = useCallback(() => setMessage(''), [])

  let pageName = SongLabel.ADD
  if (isEdit) pageName = SongLabel.EDIT_TITLE
  let title: string = pageName
  let titleLang: string | undefined
  if (songTitle !== '') {
    title = songTitle
    titleLang = 'ja'
  }

  let submitLabel = SongLabel.SAVE
  if (saving) submitLabel = SongLabel.SAVING

  return {
    title,
    breadcrumbProps: {
      links: [{ to: RoutePath.SONGS, label: SongLabel.TITLE }],
      current: pageName,
    },
    titleProps: { lang: titleLang },
    message,
    onMessageClose,
    formProps: { values, errors, slugLocked, saving, submitLabel, onChange, onSubmit },
    loadingProps: { hidden: !loading },
    formWrapperProps: { ref: formRef, hidden: loading || loadError !== '' },
    relationsProps: { ...relations.viewProps, disabled: saving },
    failedProps: {
      hidden: loadError === '',
      title: loadError,
      description: SongLabel.LOAD_FAILED_DESCRIPTION,
    },
  }
}
