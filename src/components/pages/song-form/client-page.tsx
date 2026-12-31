import ToastMessage from '@/components/atoms/toast'
import Breadcrumb from '@/components/molecules/breadcrumb'
import EmptyState from '@/components/molecules/empty-state'
import SongForm from '@/components/organisms/song-form'
import SongFormSkeleton from '@/components/organisms/song-form-skeleton'
import SongRelations from '@/components/organisms/song-relations'

import { useSongFormClientPageAction } from './client-page-action'
import styles from './styles.module.css'

export default function SongFormClientPage() {
  const action = useSongFormClientPageAction()

  return (
    <main className={styles.content}>
      <header className={styles.heading}>
        <h1 {...action.titleProps}>{action.title}</h1>
        <Breadcrumb {...action.breadcrumbProps} />
      </header>
      <SongFormSkeleton {...action.loadingProps} />
      <EmptyState {...action.failedProps} />
      <div {...action.formWrapperProps}>
        <SongForm {...action.formProps}>
          <SongRelations {...action.relationsProps} />
        </SongForm>
      </div>
      <ToastMessage message={action.message} onClose={action.onMessageClose} />
    </main>
  )
}
