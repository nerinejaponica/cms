import { IconPath } from '@/common/constants/icon-path'
import { RelationsLabel } from '@/common/constants/label/relations'
import Icon from '@/components/atoms/icon'
import Input from '@/components/atoms/input'

import { useChoiceSearchAction } from './action'
import styles from './styles.module.css'

export type ChoiceSearchProps = {
  legend: string
  emptyProps: { hidden: boolean }
  choices: { id: number; label: string; checked: boolean; onChange: () => void }[]
}

export default function ChoiceSearch({ legend, emptyProps, choices }: ChoiceSearchProps) {
  const action = useChoiceSearchAction(legend, choices)

  return (
    <fieldset className={styles.group}>
      <legend className={styles.legend}>{legend}</legend>
      <p className={styles.message} {...emptyProps}>
        {RelationsLabel.EMPTY}
      </p>
      <ul className={styles.selected}>
        {action.selected.map((choice) => (
          <li key={choice.id} className={styles.chip}>
            {choice.label}
            <button type="button" className={styles.remove} {...choice.removeProps}>
              <Icon path={IconPath.CLOSE} />
            </button>
          </li>
        ))}
      </ul>
      <Input {...action.searchProps} />
      <ul className={styles.results}>
        {action.results.map((choice) => (
          <li key={choice.id}>
            <button type="button" className={styles.result} onClick={choice.onPick}>
              {choice.label}
            </button>
          </li>
        ))}
      </ul>
      <p className={styles.message} role="status" {...action.notFoundProps}>
        {action.emptyMessage}
      </p>
      <p className={styles.message} role="status" {...action.moreProps}>
        {action.moreMessage}
      </p>
    </fieldset>
  )
}
