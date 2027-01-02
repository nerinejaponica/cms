import { useCallback, useEffect, useRef, useState, type SyntheticEvent } from 'react'

import { HttpStatusCode } from '@/common/constants/http-status-code'
import { SongLabel } from '@/common/constants/label/songs'
import { SongStatus } from '@/common/constants/song-status'
import { ApiError } from '@/common/models/api-error'
import type { Song } from '@/common/models/song'
import { useSession } from '@/components/atoms/session-provider/action'
import { getSong, getSongLyrics, updateSong } from '@/data/songs/songs-api'
import { toErrorMessage } from '@/utils/error-message'
import { toPublishWarning, toStatusInput } from '@/utils/song-publish'

const publishTexts = {
  title: SongLabel.PUBLISH_TITLE,
  question: SongLabel.PUBLISH_QUESTION,
  confirm: SongLabel.PUBLISH,
  done: SongLabel.PUBLISH_DONE,
  next: SongStatus.PUBLISHED,
}

const unpublishTexts = {
  title: SongLabel.UNPUBLISH_TITLE,
  question: SongLabel.UNPUBLISH_QUESTION,
  confirm: SongLabel.UNPUBLISH,
  done: SongLabel.UNPUBLISH_DONE,
  next: SongStatus.DRAFT,
}

const textsByStatus = {
  [SongStatus.DRAFT]: publishTexts,
  [SongStatus.PUBLISHED]: unpublishTexts,
}

export function useSongStatusDialogAction(
  song: Song | null,
  onClose: () => void,
  onChanged: (song: Song, notice: string) => void,
) {
  const { signOut } = useSession()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [loading, setLoading] = useState(false)
  const [warning, setWarning] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [shown, setShown] = useState(song)

  if (song !== null && song !== shown) {
    setShown(song)
    setWarning(null)
  }

  useEffect(() => {
    if (song === null) {
      dialogRef.current?.close()
      return
    }

    dialogRef.current?.showModal()
    dialogRef.current?.focus()
  }, [song])

  useEffect(() => {
    if (song === null || song.status !== SongStatus.DRAFT) return

    const controller = new AbortController()
    const { id } = song

    async function check() {
      try {
        const { lyrics } = await getSongLyrics(id, controller.signal)
        setWarning(toPublishWarning(lyrics))
      } catch (error) {
        if (controller.signal.aborted) return
        if (error instanceof ApiError && error.status === HttpStatusCode.UNAUTHORIZED) {
          signOut()
          return
        }

        setWarning(SongLabel.LYRICS_UNCHECKED)
      }
    }

    void check()

    return () => controller.abort()
  }, [song, signOut])

  const texts = textsByStatus[shown?.status ?? SongStatus.DRAFT]

  const onConfirm = async () => {
    if (song === null) return

    setLoading(true)
    setMessage('')

    try {
      const detail = await getSong(song.id)
      const saved = await updateSong(song.id, toStatusInput(detail, texts.next))
      onChanged({ ...song, status: saved.status, published_at: saved.published_at }, texts.done)
    } catch (error) {
      if (error instanceof ApiError && error.status === HttpStatusCode.UNAUTHORIZED) {
        signOut()
        return
      }

      setMessage(toErrorMessage(error))
    }

    setLoading(false)
    onClose()
  }

  const onCancel = (event: SyntheticEvent) => {
    if (!loading) return

    event.preventDefault()
  }

  const onDialogClose = () => {
    if (loading) {
      dialogRef.current?.showModal()
      return
    }

    onClose()
  }

  const onMessageClose = useCallback(() => setMessage(''), [])
  const publishing = shown?.status === SongStatus.DRAFT

  let note = SongLabel.UNPUBLISH_NOTE
  if (publishing) note = SongLabel.SLUG_LOCK_NOTE

  let warningText = ''
  if (publishing) warningText = warning ?? ''

  return {
    dialogProps: { ref: dialogRef, onCancel, onClose: onDialogClose },
    title: texts.title,
    question: texts.question,
    songTitle: shown?.title_ja,
    confirmLabel: texts.confirm,
    noteProps: { hidden: publishing && shown.published_at !== null },
    note,
    warning: warningText,
    loading,
    confirmLoading: loading || (song?.status === SongStatus.DRAFT && warning === null),
    onConfirm,
    message,
    onMessageClose,
  }
}
