import { RelationsLabel } from '@/common/constants/label/relations'
import Skeleton from '@/components/atoms/skeleton'
import ChoiceGroup from '@/components/molecules/choice-group'
import ChoiceSearch from '@/components/molecules/choice-search'

import type { useSongRelationsAction } from './action'
import styles from './styles.module.css'

export type SongRelationsProps = ReturnType<typeof useSongRelationsAction>['viewProps'] & {
  disabled: boolean
}

export default function SongRelations({
  artists,
  sources,
  tags,
  loadingProps,
  contentProps,
  errorProps,
  loadError,
  hidden,
  disabled,
}: SongRelationsProps) {
  return (
    <section className={styles.section} aria-label={RelationsLabel.TITLE} hidden={hidden}>
      <h2 className={styles.title}>{RelationsLabel.TITLE}</h2>
      <div role="status" aria-label={RelationsLabel.LOADING} {...loadingProps}>
        <Skeleton className={styles.skeleton} />
      </div>
      <p role="alert" className={styles.error} {...errorProps}>
        {loadError}
      </p>
      <fieldset className={styles.box} disabled={disabled} {...contentProps}>
        <ChoiceSearch {...artists} />
        <ChoiceSearch {...sources} />
        <ChoiceGroup {...tags} />
      </fieldset>
    </section>
  )
}
