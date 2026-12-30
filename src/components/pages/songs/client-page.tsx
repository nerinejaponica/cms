import { SongLabel } from '@/common/constants/label/songs'
import EmptyState from '@/components/molecules/empty-state'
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
          <EmptyState {...action.emptyProps} />
        </div>
      </section>
    </main>
  )
}
