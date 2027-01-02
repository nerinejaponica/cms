import { ApiPath } from '@/common/constants/api-path'
import type { SettingsBody, SettingsValues } from '@/common/models/settings'
import { apiClient } from '@/utils/api-client'

export function getSettings(signal?: AbortSignal) {
  return apiClient.get<SettingsBody>(ApiPath.SETTINGS, signal)
}

export function saveSettings(values: SettingsValues, signal?: AbortSignal) {
  return apiClient.put<SettingsBody>(ApiPath.ADMIN_SETTINGS, { settings: values }, signal)
}
