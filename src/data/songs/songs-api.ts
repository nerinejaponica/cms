import { ApiPath } from '@/common/constants/api-path'
import type { SongPage, SongQuery } from '@/common/models/song'
import { apiClient } from '@/utils/api-client'

export function listSongs(query: SongQuery = {}, signal?: AbortSignal) {
  const entries = Object.entries(query)
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => [key, String(value)])
  const params = new URLSearchParams(entries).toString()
  let path: string = ApiPath.ADMIN_SONGS
  if (params !== '') path = `${path}?${params}`

  return apiClient.get<SongPage>(path, signal)
}

export function deleteSong(id: number, signal?: AbortSignal) {
  return apiClient.delete<void>(`${ApiPath.ADMIN_SONGS}/${id}`, signal)
}
