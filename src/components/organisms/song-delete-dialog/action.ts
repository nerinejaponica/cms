import { useCallback, useEffect, useRef, useState, type SyntheticEvent } from 'react'

import { HttpStatusCode } from '@/common/constants/http-status-code'
import { SongLabel } from '@/common/constants/label/songs'
import { ToastVariant } from '@/common/constants/toast'
import { ApiError } from '@/common/models/api-error'
import type { Song } from '@/common/models/song'
import { useSession } from '@/components/atoms/session-provider/action'
import { deleteSong } from '@/data/songs/songs-api'
import { toErrorMessage } from '@/utils/error-message'

export function useSongDeleteDialogAction(
  song: Song | null,
  onClose: () => void,
  onDeleted: (id: number) => void,
) {
  const { signOut } = useSession()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState({ message: '', variant: ToastVariant.ERROR })

  useEffect(() => {
    if (song === null) {
      dialogRef.current?.close()
      return
    }

    dialogRef.current?.showModal()
    dialogRef.current?.focus()
  }, [song])

  const onConfirm = async () => {
    if (song === null) return

    setLoading(true)
    setToast({ message: '', variant: ToastVariant.ERROR })

    try {
      await deleteSong(song.id)
      onDeleted(song.id)
      setToast({ message: SongLabel.DELETED, variant: ToastVariant.SUCCESS })
    } catch (error) {
      if (error instanceof ApiError && error.status === HttpStatusCode.UNAUTHORIZED) {
        signOut()
        return
      }

      setToast({ message: toErrorMessage(error), variant: ToastVariant.ERROR })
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

  const onToastClose = useCallback(() => setToast((current) => ({ ...current, message: '' })), [])

  return {
    dialogProps: { ref: dialogRef, onCancel, onClose: onDialogClose },
    title: song?.title_ja,
    loading,
    onConfirm,
    toast,
    onToastClose,
  }
}
