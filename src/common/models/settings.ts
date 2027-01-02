import type { SettingsField } from '@/common/constants/field/settings'

export type SettingsValues = Record<SettingsField, string>

export type SettingsBody = {
  data: Partial<SettingsValues>
}
