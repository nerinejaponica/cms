import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { generatePath, useParams } from 'react-router'

import { HttpStatusCode } from '@/common/constants/http-status-code'
import { LyricsLabel } from '@/common/constants/label/lyrics'
import { SongLabel } from '@/common/constants/label/songs'
import { LyricsView } from '@/common/constants/lyrics-view'
import { RoutePath } from '@/common/constants/route-path'
import { ToastVariant } from '@/common/constants/toast'
import { ApiError } from '@/common/models/api-error'
import type { Footnote, StanzaErrors, StanzaForm } from '@/common/models/lyrics'
import { useSession } from '@/components/atoms/session-provider/action'
import { getSongLyrics, updateSongLyrics } from '@/data/songs/songs-api'
import { toErrorMessage } from '@/utils/error-message'
import { toLyricsErrors } from '@/utils/lyrics-issues'
import {
  createStanzaForm,
  toLastFootnoteId,
  toStanzaForms,
  toStanzas,
  withoutBlankStanzas,
} from '@/utils/lyrics-form'

export function useLyricsClientPageAction() {
  const { id } = useParams()
  const songId = Number(id)
  const { signOut } = useSession()
  const [songTitle, setSongTitle] = useState('')
  const [schemaVersion, setSchemaVersion] = useState(1)
  const [stanzas, setStanzas] = useState<StanzaForm[]>([])
  const [footnotes, setFootnotes] = useState<Footnote[]>([])
  const [lastFootnoteId, setLastFootnoteId] = useState(0)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [saving, setSaving] = useState(false)
  const [view, setView] = useState(LyricsView.EDIT)
  const [toast, setToast] = useState({ message: '', variant: ToastVariant.ERROR })

  const [stanzaErrors, setStanzaErrors] = useState<Record<number, StanzaErrors>>({})
  const [generalErrors, setGeneralErrors] = useState<string[]>([])
  const [warnings, setWarnings] = useState<string[]>([])
  const formRef = useRef<HTMLFormElement>(null)
  const focusInvalid = useRef(false)

  useEffect(() => {
    if (!focusInvalid.current) return

    focusInvalid.current = false
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [stanzaErrors])

  function showSaveError(error: unknown, sent: StanzaForm[]) {
    setToast({ message: toErrorMessage(error), variant: ToastVariant.ERROR })
    if (!(error instanceof ApiError)) return

    const { byStanza, general } = toLyricsErrors(error.details, sent)
    focusInvalid.current = true
    setView(LyricsView.EDIT)
    setStanzaErrors(byStanza)
    setGeneralErrors(general)
  }

  useEffect(() => {
    const controller = new AbortController()

    async function loadLyrics() {
      try {
        const song = await getSongLyrics(songId, controller.signal)
        setSongTitle(song.title_ja)
        setSchemaVersion(song.lyrics.schemaVersion)
        setStanzas(toStanzaForms(song.lyrics))
        setFootnotes(song.footnotes)
        setLastFootnoteId(toLastFootnoteId(song.footnotes))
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

    void loadLyrics()

    return () => controller.abort()
  }, [songId, signOut])

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSaving(true)
    setToast({ message: '', variant: ToastVariant.ERROR })
    setStanzaErrors({})
    setGeneralErrors([])
    setWarnings([])

    const sent = withoutBlankStanzas(stanzas)

    try {
      const lyrics = { schemaVersion, stanzas: toStanzas(sent) }
      const saved = await updateSongLyrics(songId, { lyrics, footnotes })
      setWarnings(saved.warnings.map((warning) => warning.message))
      setToast({ message: LyricsLabel.SAVED, variant: ToastVariant.SUCCESS })
    } catch (error) {
      if (error instanceof ApiError && error.status === HttpStatusCode.UNAUTHORIZED) {
        signOut()
        return
      }

      showSaveError(error, sent)
    }

    setSaving(false)
  }

  function clearResults() {
    setGeneralErrors([])
    setWarnings([])
  }

  const onStanzaChange = (next: StanzaForm) => {
    clearResults()
    setStanzaErrors((current) => ({ ...current, [next.key]: { japanese: '', translation: '' } }))
    setStanzas((current) =>
      current.map((stanza) => {
        if (stanza.key !== next.key) return stanza

        return next
      }),
    )
  }

  const onStanzaRemove = (key: number) => {
    clearResults()
    setStanzas((current) => current.filter((stanza) => stanza.key !== key))
  }

  const onFootnotesChange = (next: Footnote[]) => {
    clearResults()
    setLastFootnoteId((current) => toLastFootnoteId(next, current))
    setFootnotes(next)
  }

  const onAddStanza = () => setStanzas((current) => [...current, createStanzaForm()])

  const onToastClose = useCallback(() => setToast((current) => ({ ...current, message: '' })), [])

  let songCrumb: string = SongLabel.EDIT_TITLE
  let songLang: string | undefined
  if (songTitle !== '') {
    songCrumb = songTitle
    songLang = 'ja'
  }

  let submitLabel = LyricsLabel.SAVE
  if (saving) submitLabel = LyricsLabel.SAVING

  return {
    breadcrumbProps: {
      links: [
        { to: RoutePath.SONGS, label: SongLabel.TITLE },
        {
          to: generatePath(RoutePath.SONG_EDIT, { id: String(songId) }),
          label: songCrumb,
          lang: songLang,
        },
      ],
      current: LyricsLabel.TITLE,
    },
    stanzas,
    stanzaErrors,
    generalErrors: generalErrors.map((message) => ({ key: message, message })),
    footnotes,
    lastFootnoteId,
    onFootnotesChange,
    warningsProps: { hidden: warnings.length === 0 },
    warnings: warnings.map((message) => ({ key: message, message })),
    editTabProps: {
      'aria-pressed': view === LyricsView.EDIT,
      onClick: () => setView(LyricsView.EDIT),
    },
    previewTabProps: {
      'aria-pressed': view === LyricsView.PREVIEW,
      onClick: () => setView(LyricsView.PREVIEW),
    },
    editorProps: { hidden: view !== LyricsView.EDIT },
    previewHidden: view !== LyricsView.PREVIEW,
    onStanzaChange,
    onStanzaRemove,
    onAddStanza,
    onSubmit,
    saving,
    submitLabel,
    toast,
    onToastClose,
    emptyProps: { hidden: stanzas.length > 0 },
    loadingProps: { hidden: !loading },
    formProps: { ref: formRef, hidden: loading || loadError !== '' },
    failedProps: {
      hidden: loadError === '',
      title: loadError,
      description: LyricsLabel.LOAD_FAILED_DESCRIPTION,
    },
  }
}
