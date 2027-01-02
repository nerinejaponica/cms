import marker from '@/assets/marker.svg'
import { SettingsLabel } from '@/common/constants/label/settings'
import Skeleton from '@/components/atoms/skeleton'
import ToastMessage from '@/components/atoms/toast'
import EmptyState from '@/components/molecules/empty-state'
import SettingsForm from '@/components/organisms/settings-form'

import { useSettingsClientPageAction } from './client-page-action'
import styles from './styles.module.css'

export default function SettingsClientPage() {
  const action = useSettingsClientPageAction()

  return (
    <main className={styles.content}>
      <header className={styles.heading}>
        <h1>{SettingsLabel.TITLE}</h1>
        <img className={styles.marker} src={marker} alt="" />
      </header>
      <div role="status" aria-label={SettingsLabel.LOADING} {...action.loadingProps}>
        <Skeleton className={styles.skeleton} />
      </div>
      <EmptyState {...action.failedProps} />
      <div {...action.formWrapperProps}>
        <SettingsForm {...action.formProps} />
      </div>
      <ToastMessage {...action.toastProps} />
    </main>
  )
}
