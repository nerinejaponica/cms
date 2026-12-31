import { RelationsLabel } from '@/common/constants/label/relations'

import styles from './styles.module.css'

export type ChoiceGroupProps = {
  legend: string
  emptyProps: { hidden: boolean }
  choices: { id: number; label: string; checked: boolean; onChange: () => void }[]
}

export default function ChoiceGroup({ legend, emptyProps, choices }: ChoiceGroupProps) {
  return (
    <fieldset className={styles.group}>
      <legend className={styles.legend}>{legend}</legend>
      <p className={styles.empty} {...emptyProps}>
        {RelationsLabel.EMPTY}
      </p>
      <div className={styles.choices}>
        {choices.map((choice) => (
          <label key={choice.id} className={styles.choice}>
            <input type="checkbox" checked={choice.checked} onChange={choice.onChange} />
            {choice.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
