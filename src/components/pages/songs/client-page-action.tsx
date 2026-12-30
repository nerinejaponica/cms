import { useCallback, useEffect, useState } from 'react'

import { HttpStatusCode } from '@/common/constants/http-status-code'
import { SongLabel } from '@/common/constants/label/songs'
import type { SongStatus } from '@/common/constants/song-status'
import { ApiError } from '@/common/models/api-error'
import type { Song } from '@/common/models/song'
import { useSession } from '@/components/atoms/session-provider/action'
import { listSongs } from '@/data/songs/songs-api'
import { toErrorMessage } from '@/utils/error-message'

export function useSongClientPageAction() {
  const { signOut } = useSession()
  const [songs, setSongs] = useState<Song[]>([])
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [status, setStatus] = useState<SongStatus>()

  useEffect(() => {
    const controller = new AbortController()

    function showError(error: unknown) {
      if (error instanceof ApiError && error.status === HttpStatusCode.UNAUTHORIZED) {
        signOut()
        return
      }

      setFailed(true)
      setMessage(toErrorMessage(error))
    }

    async function loadSongs() {
      try {
        const page = await listSongs({ status }, controller.signal)
        setSongs(page.data)
      } catch (error) {
        if (controller.signal.aborted) return
        showError(error)
      }

      setLoading(false)
    }

    void loadSongs()

    return () => controller.abort()
  }, [attempt, status, signOut])

  const onMessageClose = useCallback(() => setMessage(''), [])

  const startLoading = () => {
    setLoading(true)
    setFailed(false)
    setMessage('')
  }

  const onStatusChange = (nextStatus?: SongStatus) => {
    if (nextStatus === status) return

    startLoading()
    setSongs([])
    setStatus(nextStatus)
  }

  const onRetry = () => {
    startLoading()
    setAttempt((current) => current + 1)
  }

  let emptyText = SongLabel.EMPTY
  if (status !== undefined) emptyText = SongLabel.EMPTY_FILTERED

  return {
    songs,
    status,
    onStatusChange,
    emptyText,
    message,
    onMessageClose,
    loadingProps: { hidden: !loading },
    emptyProps: { hidden: loading || failed || songs.length > 0 },
    retryProps: { hidden: !failed, onClick: onRetry },
  }
}
