import { IconPath } from '@/common/constants/icon-path'
import { TaxonomyLabel } from '@/common/constants/label/taxonomy'
import type { TaxonomyKind } from '@/common/constants/taxonomy'
import Button from '@/components/atoms/button'
import Icon from '@/components/atoms/icon'
import ToastMessage from '@/components/atoms/toast'

import { useTaxonomyDeleteDialogAction, type TaxonomyRemoval } from './action'
import styles from './styles.module.css'

export type TaxonomyDeleteDialogProps = {
  removal: TaxonomyRemoval | null
  onClose: () => void
  onDeleted: (kind: TaxonomyKind, id: number) => void
}

export default function TaxonomyDeleteDialog({
  removal,
  onClose,
  onDeleted,
}: TaxonomyDeleteDialogProps) {
  const action = useTaxonomyDeleteDialogAction(removal, onClose, onDeleted)

  return (
    <>
      <dialog
        className={styles.dialog}
        aria-labelledby="taxonomy-delete-title"
        aria-describedby="taxonomy-delete-description"
        {...action.dialogProps}
      >
        <header className={styles.header}>
          <h2 id="taxonomy-delete-title" className={styles.heading}>
            {TaxonomyLabel.DELETE_TITLE}
          </h2>
          <button
            type="button"
            className={styles.close}
            aria-label={TaxonomyLabel.CLOSE}
            disabled={action.loading}
            onClick={onClose}
          >
            <Icon path={IconPath.CLOSE} />
          </button>
        </header>
        <p id="taxonomy-delete-description" className={styles.description}>
          {TaxonomyLabel.DELETE_QUESTION} <strong>{action.name}</strong>?{' '}
          {TaxonomyLabel.DELETE_WARNING}
        </p>
        <div className={styles.actions}>
          <Button
            type="button"
            className={styles.cancel}
            disabled={action.loading}
            onClick={onClose}
          >
            {TaxonomyLabel.CANCEL}
          </Button>
          <Button
            type="button"
            className={styles.confirm}
            loading={action.loading}
            onClick={action.onConfirm}
          >
            {TaxonomyLabel.DELETE}
          </Button>
        </div>
      </dialog>
      <ToastMessage
        message={action.toast.message}
        variant={action.toast.variant}
        onClose={action.onToastClose}
      />
    </>
  )
}
