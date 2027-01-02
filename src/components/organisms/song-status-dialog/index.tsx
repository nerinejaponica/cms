import { IconPath } from '@/common/constants/icon-path'
import { SongLabel } from '@/common/constants/label/songs'
import type { Song } from '@/common/models/song'
import Button from '@/components/atoms/button'
import Icon from '@/components/atoms/icon'
import ToastMessage from '@/components/atoms/toast'

import { useSongStatusDialogAction } from './action'
import styles from './styles.module.css'

export type SongStatusDialogProps = {
  song: Song | null
  onClose: () => void
  onChanged: (song: Song, notice: string) => void
}

export default function SongStatusDialog({ song, onClose, onChanged }: SongStatusDialogProps) {
  const action = useSongStatusDialogAction(song, onClose, onChanged)

  return (
    <>
      <dialog
        className={styles.dialog}
        aria-labelledby="song-status-title"
        aria-describedby="song-status-description"
        {...action.dialogProps}
      >
        <header className={styles.header}>
          <h2 id="song-status-title" className={styles.heading}>
            {action.title}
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
        <div id="song-status-description" className={styles.description}>
          <p>
            {action.question} <strong lang="ja">{action.songTitle}</strong>?
          </p>
          <p {...action.noteProps}>{action.note}</p>
          <p role="status" className={styles.warning}>
            {action.warning}
          </p>
        </div>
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
            loading={action.confirmLoading}
            onClick={action.onConfirm}
          >
            {action.confirmLabel}
          </Button>
        </div>
      </dialog>
      <ToastMessage message={action.message} onClose={action.onMessageClose} />
    </>
  )
}
