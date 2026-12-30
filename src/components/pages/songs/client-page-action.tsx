import { useEffect, useState } from 'react'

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
  }, [status, signOut])

  const onStatusChange = (nextStatus?: SongStatus) => {
    if (nextStatus === status) return

    setLoading(true)
    setFailed(false)
    setMessage('')
    setSongs([])
    setStatus(nextStatus)
  }

  let title: string = SongLabel.EMPTY
  let description = SongLabel.EMPTY_DESCRIPTION
  let titleRole: string | undefined
  if (status !== undefined) {
    title = SongLabel.EMPTY_FILTERED
    description = SongLabel.EMPTY_FILTERED_DESCRIPTION
  }
  if (failed) {
    title = message
    description = SongLabel.FAILED_DESCRIPTION
    titleRole = 'alert'
  }

  return {
    songs,
    status,
    onStatusChange,
    loadingProps: { hidden: !loading },
    emptyProps: { hidden: loading || songs.length > 0, title, description, titleRole },
  }
}
