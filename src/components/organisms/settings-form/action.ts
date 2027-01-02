import type { ChangeEvent } from 'react'

import { SettingsField } from '@/common/constants/field/settings'
import { SettingsLabel } from '@/common/constants/label/settings'
import { SettingsLimit } from '@/common/constants/settings-limit'
import type { SettingsValues } from '@/common/models/settings'
import { getInputFieldMessageAction } from '@/components/molecules/input-field-message/action'

type ControlEvent = ChangeEvent<HTMLInputElement | HTMLTextAreaElement>

export function getSettingsFormAction(
  values: SettingsValues,
  errors: Record<string, string>,
  saving: boolean,
  onChange: (field: SettingsField, value: string) => void,
) {
  function toField(
    name: SettingsField,
    label: SettingsLabel,
    hint: SettingsLabel,
    placeholder: SettingsLabel,
  ) {
    const message = errors[name] ?? ''
    const { describedBy, messageProps } = getInputFieldMessageAction(name, message)

    return {
      field: { id: name, label, hint, message, messageProps },
      control: {
        id: name,
        name,
        placeholder,
        value: values[name],
        readOnly: saving,
        maxLength: SettingsLimit.VALUE_MAX,
        'aria-invalid': message !== '',
        'aria-describedby': describedBy,
        onChange: (event: ControlEvent) => onChange(name, event.currentTarget.value),
      },
    }
  }

  return {
    tagline: toField(
      SettingsField.TAGLINE,
      SettingsLabel.TAGLINE,
      SettingsLabel.TAGLINE_HINT,
      SettingsLabel.TAGLINE_PLACEHOLDER,
    ),
    repostNotice: toField(
      SettingsField.REPOST_NOTICE,
      SettingsLabel.REPOST_NOTICE,
      SettingsLabel.REPOST_NOTICE_HINT,
      SettingsLabel.REPOST_NOTICE_PLACEHOLDER,
    ),
  }
}
