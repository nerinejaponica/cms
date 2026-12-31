import type { FormHTMLAttributes } from 'react'
import { Link } from 'react-router'

import rabbit from '@/assets/rabbit.svg'
import type { SongField } from '@/common/constants/field/song'
import { SongLabel } from '@/common/constants/label/songs'
import { RoutePath } from '@/common/constants/route-path'
import type { SongFormValues } from '@/common/models/song'
import Button from '@/components/atoms/button'
import Input from '@/components/atoms/input'
import Select from '@/components/atoms/select'
import Textarea from '@/components/atoms/textarea'
import FormField from '@/components/molecules/form-field'

import { getSongFormAction } from './action'
import styles from './styles.module.css'

export type SongFormProps = Omit<FormHTMLAttributes<HTMLFormElement>, 'onChange'> & {
  values: SongFormValues
  errors: Record<string, string>
  slugLocked: boolean
  saving: boolean
  submitLabel: string
  onChange: (field: SongField, value: string) => void
}

export default function SongForm({
  values,
  errors,
  slugLocked,
  saving,
  submitLabel,
  onChange,
  children,
  ...props
}: SongFormProps) {
  const fields = getSongFormAction(values, errors, slugLocked, onChange)

  return (
    <form className={styles.form} noValidate {...props}>
      <section className={styles.section}>
        <h2 className={styles.title}>{SongLabel.SECTION_TITLE}</h2>
        <img className={styles.rabbit} src={rabbit} alt="" />
        <div className={styles.box}>
          <FormField {...fields.titleJa.field}>
            <Input lang="ja" {...fields.titleJa.control} />
          </FormField>
          <FormField {...fields.titleRomaji.field}>
            <Input {...fields.titleRomaji.control} />
          </FormField>
          <FormField {...fields.titleId.field}>
            <Input {...fields.titleId.control} />
          </FormField>
          <FormField {...fields.slug.field}>
            <Input {...fields.slug.control} />
          </FormField>
        </div>
      </section>
      <section className={styles.section}>
        <h2 className={styles.title}>{SongLabel.SECTION_INFO}</h2>
        <div className={styles.box}>
          <FormField {...fields.year.field}>
            <Input inputMode="numeric" {...fields.year.control} />
          </FormField>
          <FormField {...fields.album.field}>
            <Input {...fields.album.control} />
          </FormField>
          <FormField {...fields.lyricist.field}>
            <Input {...fields.lyricist.control} />
          </FormField>
          <FormField {...fields.composer.field}>
            <Input {...fields.composer.control} />
          </FormField>
          <FormField {...fields.description.field}>
            <Textarea rows={6} {...fields.description.control} />
          </FormField>
        </div>
      </section>
      <section className={styles.section}>
        <h2 className={styles.title}>{SongLabel.SECTION_PUBLISH}</h2>
        <div className={styles.box}>
          <FormField {...fields.status.field}>
            <Select {...fields.status.control}>
              {fields.statusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </FormField>
        </div>
      </section>
      {children}
      <div className={styles.actions}>
        <Link className={styles.cancel} to={RoutePath.SONGS}>
          {SongLabel.CANCEL}
        </Link>
        <Button type="submit" className={styles.submit} loading={saving}>
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}
