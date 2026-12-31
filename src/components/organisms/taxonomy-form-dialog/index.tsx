import teabag from '@/assets/teabag.svg'
import { IconPath } from '@/common/constants/icon-path'
import { TaxonomyLabel } from '@/common/constants/label/taxonomy'
import type { TaxonomyKind } from '@/common/constants/taxonomy'
import type { TaxonomyItem } from '@/common/models/taxonomy'
import Button from '@/components/atoms/button'
import Icon from '@/components/atoms/icon'
import Select from '@/components/atoms/select'
import InputFieldMessage from '@/components/molecules/input-field-message'

import { useTaxonomyFormDialogAction, type TaxonomyTarget } from './action'
import styles from './styles.module.css'

export type TaxonomyFormDialogProps = {
  target: TaxonomyTarget | null
  onClose: () => void
  onSaved: (kind: TaxonomyKind, item: TaxonomyItem) => void
}

export default function TaxonomyFormDialog({ target, onClose, onSaved }: TaxonomyFormDialogProps) {
  const action = useTaxonomyFormDialogAction(target, onClose, onSaved)

  return (
    <dialog className={styles.dialog} aria-labelledby="taxonomy-form-title" {...action.dialogProps}>
      <header className={styles.header}>
        <h2 id="taxonomy-form-title" className={styles.heading}>
          {action.title}
        </h2>
        <img className={styles.teabag} src={teabag} alt="" />
        <button
          type="button"
          className={styles.close}
          aria-label={TaxonomyLabel.CLOSE}
          disabled={action.saving}
          onClick={onClose}
        >
          <Icon path={IconPath.CLOSE} />
        </button>
      </header>
      <form noValidate onSubmit={action.onSubmit}>
        <div className={styles.fields}>
          <div {...action.nameProps}>
            <InputFieldMessage {...action.name} />
          </div>
          <div {...action.japaneseProps}>
            <InputFieldMessage lang="ja" {...action.nameJa} />
          </div>
          <div {...action.japaneseProps}>
            <InputFieldMessage {...action.nameRomaji} />
          </div>
          <div className={styles.kind} {...action.kindProps}>
            <label htmlFor={action.kindControl.id}>{action.kindControl.label}</label>
            <Select
              id={action.kindControl.id}
              value={action.kindControl.value}
              onChange={action.kindControl.onChange}
              aria-describedby={action.kindMessage.describedBy}
            >
              {action.kindOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </Select>
            <p className={styles.error} role="alert" {...action.kindMessage.messageProps}>
              {action.kindError}
            </p>
          </div>
          <InputFieldMessage {...action.slug} />
          <p className={styles.error} role="alert" {...action.messageProps}>
            {action.message}
          </p>
        </div>
        <div className={styles.actions}>
          <Button
            type="button"
            className={styles.cancel}
            disabled={action.saving}
            onClick={onClose}
          >
            {TaxonomyLabel.CANCEL}
          </Button>
          <Button type="submit" className={styles.confirm} loading={action.saving}>
            {action.submitLabel}
          </Button>
        </div>
      </form>
    </dialog>
  )
}
