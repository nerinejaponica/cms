import marker from '@/assets/marker.svg'
import { IconPath } from '@/common/constants/icon-path'
import { TaxonomyLabel } from '@/common/constants/label/taxonomy'
import { ToastVariant } from '@/common/constants/toast'
import Icon from '@/components/atoms/icon'
import Skeleton from '@/components/atoms/skeleton'
import ToastMessage from '@/components/atoms/toast'
import EmptyState from '@/components/molecules/empty-state'
import TaxonomyFormDialog from '@/components/organisms/taxonomy-form-dialog'

import { useTaxonomyClientPageAction } from './client-page-action'
import styles from './styles.module.css'

export default function TaxonomyClientPage() {
  const action = useTaxonomyClientPageAction()

  return (
    <main className={styles.content}>
      <header className={styles.heading}>
        <h1>{TaxonomyLabel.TITLE}</h1>
        <img className={styles.marker} src={marker} alt="" />
      </header>
      <div className={styles.toolbar}>
        <button type="button" className={styles.add} {...action.addProps}>
          {action.addLabel}
        </button>
      </div>
      <div {...action.folderProps}>
        <div className={styles.tabs}>
          {action.tabs.map((tab) => (
            <button key={tab.key} type="button" className={styles.tab} {...tab.buttonProps}>
              {tab.label}
            </button>
          ))}
        </div>
        <div className={styles.body}>
          <table className={styles.table} aria-label={TaxonomyLabel.TITLE} {...action.tableProps}>
            <thead>
              <tr>
                <th scope="col">{TaxonomyLabel.NAME}</th>
                <th scope="col">{TaxonomyLabel.SLUG}</th>
                <th scope="col" className={styles.kind} {...action.kindColumnProps}>
                  {TaxonomyLabel.KIND}
                </th>
                <th scope="col" className={styles.action} aria-label={TaxonomyLabel.ACTION} />
              </tr>
            </thead>
            <tbody>
              {action.rows.map((row) => (
                <tr key={row.id}>
                  <td>
                    <span className={styles.name} lang={row.lang}>
                      {row.name}
                    </span>
                    <span className={styles.muted}>{row.romaji}</span>
                  </td>
                  <td className={styles.muted}>{row.slug}</td>
                  <td className={styles.kind} {...action.kindColumnProps}>
                    {row.detail}
                  </td>
                  <td>
                    <button type="button" className={styles.edit} {...row.editProps}>
                      <Icon path={IconPath.PENCIL} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tbody aria-hidden="true" {...action.skeletonProps}>
              {action.skeletonRows.map((row) => (
                <tr key={row}>
                  <td>
                    <Skeleton className={styles.line} />
                  </td>
                  <td>
                    <Skeleton className={styles.line} />
                  </td>
                  <td className={styles.kind} {...action.kindColumnProps}>
                    <Skeleton className={styles.line} />
                  </td>
                  <td />
                </tr>
              ))}
            </tbody>
          </table>
          <p role="status" className={styles.announcement} {...action.loadingProps}>
            {TaxonomyLabel.LOADING}
          </p>
          <EmptyState {...action.emptyProps} />
        </div>
      </div>
      <TaxonomyFormDialog key={action.dialogKey} {...action.dialogProps} />
      <ToastMessage
        message={action.notice}
        variant={ToastVariant.SUCCESS}
        onClose={action.onNoticeClose}
      />
    </main>
  )
}
