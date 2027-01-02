import type { FormHTMLAttributes } from 'react'

import type { SettingsField } from '@/common/constants/field/settings'
import { SettingsLabel } from '@/common/constants/label/settings'
import type { SettingsValues } from '@/common/models/settings'
import Button from '@/components/atoms/button'
import Input from '@/components/atoms/input'
import Textarea from '@/components/atoms/textarea'
import FormField from '@/components/molecules/form-field'

import { getSettingsFormAction } from './action'
import styles from './styles.module.css'

export type SettingsFormProps = Omit<FormHTMLAttributes<HTMLFormElement>, 'onChange'> & {
  values: SettingsValues
  errors: Record<string, string>
  saving: boolean
  submitLabel: string
  onChange: (field: SettingsField, value: string) => void
}

export default function SettingsForm({
  values,
  errors,
  saving,
  submitLabel,
  onChange,
  ...props
}: SettingsFormProps) {
  const fields = getSettingsFormAction(values, errors, saving, onChange)

  return (
    <form className={styles.form} noValidate {...props}>
      <section className={styles.section}>
        <h2 className={styles.title}>{SettingsLabel.SECTION_SITE}</h2>
        <div className={styles.box}>
          <FormField {...fields.tagline.field}>
            <Input {...fields.tagline.control} />
          </FormField>
          <FormField {...fields.repostNotice.field}>
            <Textarea rows={6} {...fields.repostNotice.control} />
          </FormField>
        </div>
      </section>
      <div className={styles.actions}>
        <Button type="submit" className={styles.submit} loading={saving}>
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}
