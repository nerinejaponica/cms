import { useCallback, useEffect, useRef, useState, type SyntheticEvent } from 'react'

import { HttpStatusCode } from '@/common/constants/http-status-code'
import { TaxonomyLabel } from '@/common/constants/label/taxonomy'
import type { TaxonomyKind } from '@/common/constants/taxonomy'
import { ToastVariant } from '@/common/constants/toast'
import { ApiError } from '@/common/models/api-error'
import { useSession } from '@/components/atoms/session-provider/action'
import { deleteTaxonomy } from '@/data/taxonomy/taxonomy-api'
import { toErrorMessage } from '@/utils/error-message'

export type TaxonomyRemoval = { kind: TaxonomyKind; id: number; name: string }

export function useTaxonomyDeleteDialogAction(
  removal: TaxonomyRemoval | null,
  onClose: () => void,
  onDeleted: (kind: TaxonomyKind, id: number) => void,
) {
  const { signOut } = useSession()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState({ message: '', variant: ToastVariant.ERROR })

  useEffect(() => {
    if (removal === null) {
      dialogRef.current?.close()
      return
    }

    dialogRef.current?.showModal()
    dialogRef.current?.focus()
  }, [removal])

  const onConfirm = async () => {
    if (removal === null) return

    setLoading(true)
    setToast({ message: '', variant: ToastVariant.ERROR })

    try {
      await deleteTaxonomy(removal.kind, removal.id)
      onDeleted(removal.kind, removal.id)
      setToast({ message: TaxonomyLabel.DELETED, variant: ToastVariant.SUCCESS })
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

  const onToastClose = useCallback(() => setToast((current) => ({ ...current, message: '' })), [])

  return {
    dialogProps: { ref: dialogRef, onCancel, onClose },
    name: removal?.name,
    loading,
    onConfirm,
    toast,
    onToastClose,
  }
}
