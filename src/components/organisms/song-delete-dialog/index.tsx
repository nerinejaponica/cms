import { IconPath } from '@/common/constants/icon-path'
import { SongLabel } from '@/common/constants/label/songs'
import type { Song } from '@/common/models/song'
import Button from '@/components/atoms/button'
import Icon from '@/components/atoms/icon'
import ToastMessage from '@/components/atoms/toast'

import { useSongDeleteDialogAction } from './action'
import styles from './styles.module.css'

export type SongDeleteDialogProps = {
  song: Song | null
  onClose: () => void
  onDeleted: (id: number) => void
}

export default function SongDeleteDialog({ song, onClose, onDeleted }: SongDeleteDialogProps) {
  const action = useSongDeleteDialogAction(song, onClose, onDeleted)

  return (
    <>
      <dialog
        className={styles.dialog}
        aria-labelledby="song-delete-title"
        aria-describedby="song-delete-description"
        {...action.dialogProps}
      >
        <header className={styles.header}>
          <h2 id="song-delete-title" className={styles.heading}>
            {SongLabel.DELETE_TITLE}
          </h2>
          <button
            type="button"
            className={styles.close}
            aria-label={SongLabel.CLOSE}
            disabled={action.loading}
            onClick={onClose}
          >
            <Icon path={IconPath.CLOSE} />
          </button>
        </header>
        <p id="song-delete-description" className={styles.description}>
          {SongLabel.DELETE_QUESTION} <strong lang="ja">{action.title}</strong>?{' '}
          {SongLabel.DELETE_WARNING}
        </p>
        <div className={styles.actions}>
          <Button
            type="button"
            className={styles.cancel}
            disabled={action.loading}
            onClick={onClose}
          >
            {SongLabel.CANCEL}
          </Button>
          <Button
            type="button"
            className={styles.confirm}
            loading={action.loading}
            onClick={action.onConfirm}
          >
            {SongLabel.DELETE}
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
