import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react'
import { useLocation, useNavigate } from 'react-router'

import { HttpStatusCode } from '@/common/constants/http-status-code'
import { SongLabel } from '@/common/constants/label/songs'
import { PageSize } from '@/common/constants/page-size'
import type { SongStatus } from '@/common/constants/song-status'
import { ApiError } from '@/common/models/api-error'
import type { Song } from '@/common/models/song'
import { useSession } from '@/components/atoms/session-provider/action'
import { listSongs } from '@/data/songs/songs-api'
import { toErrorMessage } from '@/utils/error-message'

export function useSongClientPageAction() {
  const { signOut } = useSession()
  const location = useLocation()
  const navigate = useNavigate()
  const [songs, setSongs] = useState<Song[]>([])
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const [status, setStatus] = useState<SongStatus>()
  const [nextCursor, setNextCursor] = useState<string | null>(null)
  const [loadingMore, setLoadingMore] = useState(false)
  const [moreMessage, setMoreMessage] = useState('')
  const [moreFailed, setMoreFailed] = useState(false)
  const moreRef = useRef<HTMLDivElement>(null)
  const [deleting, setDeleting] = useState<Song | null>(null)
  const [toggling, setToggling] = useState<Song | null>(null)
  const moreRequest = useRef<AbortController | null>(null)
  const [notice, setNotice] = useState(() => String(location.state?.notice ?? ''))

  useEffect(() => {
    if (location.state === null) return

    navigate(location.pathname, { replace: true, state: null })
  }, [location, navigate])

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
        const page = await listSongs({ status, limit: PageSize.SONGS }, controller.signal)
        setSongs(page.data)
        setNextCursor(page.next_cursor)
      } catch (error) {
        if (controller.signal.aborted) return
        showError(error)
      }

      setLoading(false)
    }

    void loadSongs()

    return () => controller.abort()
  }, [status, signOut])

  useEffect(() => () => moreRequest.current?.abort(), [])

  const loadMore = useCallback(async () => {
    if (nextCursor === null) return

    const controller = new AbortController()
    moreRequest.current = controller
    setLoadingMore(true)
    setMoreFailed(false)
    setMoreMessage('')

    try {
      const query = { status, cursor: nextCursor, limit: PageSize.SONGS }
      const page = await listSongs(query, controller.signal)
      setSongs((current) => [...current, ...page.data])
      setNextCursor(page.next_cursor)
    } catch (error) {
      if (controller.signal.aborted) return
      if (error instanceof ApiError && error.status === HttpStatusCode.UNAUTHORIZED) {
        signOut()
        return
      }

      setMoreFailed(true)
      setMoreMessage(toErrorMessage(error))
    }

    setLoadingMore(false)
  }, [nextCursor, status, signOut])

  useEffect(() => {
    const target = moreRef.current
    if (target === null || nextCursor === null || loadingMore || moreFailed) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return

        observer.disconnect()
        void loadMore()
      },
      { rootMargin: '200px' },
    )
    observer.observe(target)

    return () => observer.disconnect()
  }, [nextCursor, loadingMore, moreFailed, loadMore])

  const onMoreMessageClose = useCallback(() => setMoreMessage(''), [])

  const onDeleteClose = () => setDeleting(null)

  const onDeleted = (id: number) => setSongs((current) => current.filter((song) => song.id !== id))

  const onStatusDialogClose = () => setToggling(null)

  const onStatusChanged = (saved: Song, text: string) => {
    setSongs((current) =>
      current
        .map((song) => {
          if (song.id !== saved.id) return song

          return saved
        })
        .filter((song) => status === undefined || song.status === status),
    )
    setNotice(text)
  }

  const onNoticeClose = useCallback(() => setNotice(''), [])

  const onStatusChange = (nextStatus?: SongStatus) => {
    if (nextStatus === status) return

    moreRequest.current?.abort()
    setNextCursor(null)
    setLoadingMore(false)
    setMoreFailed(false)
    setMoreMessage('')
    setLoading(true)
    setFailed(false)
    setMessage('')
    setSongs([])
    setStatus(nextStatus)
  }

  const addBlocked = loading || failed
  const onAddClick = (event: MouseEvent) => {
    if (!addBlocked) return

    event.preventDefault()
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
    addProps: { 'aria-disabled': addBlocked, onClick: onAddClick },
    songs,
    status,
    notice,
    onNoticeClose,
    listLoading: loading || loadingMore,
    onStatusChange,
    toggling,
    onToggleStatus: setToggling,
    onStatusDialogClose,
    onStatusChanged,
    deleting,
    onDelete: setDeleting,
    onDeleteClose,
    onDeleted,
    moreRef,
    onRetryMore: loadMore,
    moreMessage,
    onMoreMessageClose,
    loadingMoreProps: { hidden: !loadingMore },
    retryProps: { hidden: !moreFailed },
    loadingProps: { hidden: !loading },
    emptyProps: {
      hidden: loading || songs.length > 0 || nextCursor !== null,
      title,
      description,
      titleRole,
    },
  }
}
