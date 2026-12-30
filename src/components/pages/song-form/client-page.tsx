import { Link } from 'react-router'

import { IconPath } from '@/common/constants/icon-path'
import { SongLabel } from '@/common/constants/label/songs'
import { RoutePath } from '@/common/constants/route-path'
import Icon from '@/components/atoms/icon'
import ToastMessage from '@/components/atoms/toast'
import EmptyState from '@/components/molecules/empty-state'
import SongForm from '@/components/organisms/song-form'
import SongFormSkeleton from '@/components/organisms/song-form-skeleton'

import { useSongFormClientPageAction } from './client-page-action'
import styles from './styles.module.css'

export default function SongFormClientPage() {
  const action = useSongFormClientPageAction()

  return (
    <main className={styles.content}>
      <header className={styles.heading}>
        <Link className={styles.back} to={RoutePath.SONGS} aria-label={SongLabel.BACK}>
          <Icon path={IconPath.CHEVRON_LEFT} />
        </Link>
        <h1 {...action.titleProps}>{action.title}</h1>
      </header>
      <SongFormSkeleton {...action.loadingProps} />
      <EmptyState {...action.failedProps} />
      <div {...action.formWrapperProps}>
        <SongForm {...action.formProps} />
      </div>
      <ToastMessage message={action.message} onClose={action.onMessageClose} />
    </main>
  )
}
