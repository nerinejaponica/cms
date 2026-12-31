import { ApiPath } from '@/common/constants/api-path'
import type { LyricsInput, SavedLyrics, SongLyrics } from '@/common/models/lyrics'
import type { SongDetail, SongInput, SongPage, SongQuery } from '@/common/models/song'
import type { SongRelations, SongRelationsInput } from '@/common/models/taxonomy'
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

export function getSong(id: number, signal?: AbortSignal) {
  return apiClient.get<SongDetail>(`${ApiPath.ADMIN_SONGS}/${id}`, signal)
}

export function createSong(input: SongInput, signal?: AbortSignal) {
  return apiClient.post<SongDetail>(ApiPath.ADMIN_SONGS, input, signal)
}

export function updateSong(id: number, input: SongInput, signal?: AbortSignal) {
  return apiClient.put<SongDetail>(`${ApiPath.ADMIN_SONGS}/${id}`, input, signal)
}

export function getSongLyrics(id: number, signal?: AbortSignal) {
  return apiClient.get<SongLyrics>(`${ApiPath.ADMIN_SONGS}/${id}`, signal)
}

export function updateSongLyrics(id: number, input: LyricsInput, signal?: AbortSignal) {
  return apiClient.put<SavedLyrics>(`${ApiPath.ADMIN_SONGS}/${id}/lyrics`, input, signal)
}

export function getSongRelations(id: number, signal?: AbortSignal) {
  return apiClient.get<SongRelations & { title_ja: string }>(`${ApiPath.ADMIN_SONGS}/${id}`, signal)
}

export function updateSongRelations(id: number, input: SongRelationsInput, signal?: AbortSignal) {
  return apiClient.put<SongRelations>(`${ApiPath.ADMIN_SONGS}/${id}/relations`, input, signal)
}
