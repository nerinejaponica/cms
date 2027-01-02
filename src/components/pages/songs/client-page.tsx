import { Link } from 'react-router'

import marker from '@/assets/marker.svg'
import { SongLabel } from '@/common/constants/label/songs'
import { RoutePath } from '@/common/constants/route-path'
import { ToastVariant } from '@/common/constants/toast'
import Button from '@/components/atoms/button'
import ToastMessage from '@/components/atoms/toast'
import EmptyState from '@/components/molecules/empty-state'
import SongDeleteDialog from '@/components/organisms/song-delete-dialog'
import SongList from '@/components/organisms/song-list'
import SongStatusDialog from '@/components/organisms/song-status-dialog'

import { useSongClientPageAction } from './client-page-action'
import styles from './styles.module.css'

export default function SongClientPage() {
  const action = useSongClientPageAction()

  return (
    <main className={styles.content}>
      <section className={styles.panel}>
        <header className={styles.heading}>
          <h1>{SongLabel.TITLE}</h1>
          <img className={styles.marker} src={marker} alt="" />
        </header>
        <div className={styles.toolbar}>
          <Link className={styles.add} to={RoutePath.SONG_CREATE} {...action.addProps}>
            {SongLabel.ADD}
          </Link>
        </div>
        <div className={styles.body}>
          <SongList
            songs={action.songs}
            status={action.status}
            loading={action.listLoading}
            onStatusChange={action.onStatusChange}
            onDelete={action.onDelete}
            onToggleStatus={action.onToggleStatus}
          />
          <p role="status" className={styles.announcement} {...action.loadingProps}>
            {SongLabel.LOADING}
          </p>
          <EmptyState {...action.emptyProps} />
        </div>
        <div ref={action.moreRef} className={styles.tail}>
          <p role="status" className={styles.announcement} {...action.loadingMoreProps}>
            {SongLabel.LOADING_MORE}
          </p>
          <Button
            type="button"
            className={styles.more}
            onClick={action.onRetryMore}
            {...action.retryProps}
          >
            {SongLabel.LOAD_MORE}
          </Button>
        </div>
        <ToastMessage message={action.moreMessage} onClose={action.onMoreMessageClose} />
      </section>
      <ToastMessage
        message={action.notice}
        variant={ToastVariant.SUCCESS}
        onClose={action.onNoticeClose}
      />
      <SongStatusDialog
        song={action.toggling}
        onClose={action.onStatusDialogClose}
        onChanged={action.onStatusChanged}
      />
      <SongDeleteDialog
        song={action.deleting}
        onClose={action.onDeleteClose}
        onDeleted={action.onDeleted}
      />
    </main>
  )
}
