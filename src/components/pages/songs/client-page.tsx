import { SongLabel } from '@/common/constants/label/songs'
import Button from '@/components/atoms/button'
import ToastMessage from '@/components/atoms/toast'
import SongList from '@/components/organisms/song-list'

import { useSongClientPageAction } from './client-page-action'
import styles from './styles.module.css'

export default function SongClientPage() {
  const action = useSongClientPageAction()

  return (
    <main className={styles.content}>
      <section className={styles.panel}>
        <header className={styles.heading}>
          <h1>{SongLabel.TITLE}</h1>
        </header>
        <div className={styles.body}>
          <SongList
            songs={action.songs}
            status={action.status}
            onStatusChange={action.onStatusChange}
          />
          <p role="status" className={styles.state} {...action.loadingProps}>
            {SongLabel.LOADING}
          </p>
          <p className={styles.state} {...action.emptyProps}>
            {action.emptyText}
          </p>
          <Button type="button" className={styles.retry} {...action.retryProps}>
            {SongLabel.RETRY}
          </Button>
        </div>
      </section>
      <ToastMessage message={action.message} onClose={action.onMessageClose} />
    </main>
  )
}
