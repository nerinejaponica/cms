import { ApiPath } from '@/common/constants/api-path'
import type { Artist, ListBody, Source, Tag } from '@/common/models/taxonomy'
import { apiClient } from '@/utils/api-client'

export function listArtists(signal?: AbortSignal) {
  return apiClient.get<ListBody<Artist>>(ApiPath.ARTISTS, signal)
}

export function listSources(signal?: AbortSignal) {
  return apiClient.get<ListBody<Source>>(ApiPath.SOURCES, signal)
}

export function listTags(signal?: AbortSignal) {
  return apiClient.get<ListBody<Tag>>(ApiPath.TAGS, signal)
}
