import { ApiPath } from '@/common/constants/api-path'
import { TaxonomyKind } from '@/common/constants/taxonomy'
import type {
  Artist,
  ListBody,
  Source,
  Tag,
  TaxonomyInput,
  TaxonomyItem,
} from '@/common/models/taxonomy'
import { apiClient } from '@/utils/api-client'

const adminPaths: Record<TaxonomyKind, ApiPath> = {
  [TaxonomyKind.ARTISTS]: ApiPath.ADMIN_ARTISTS,
  [TaxonomyKind.SOURCES]: ApiPath.ADMIN_SOURCES,
  [TaxonomyKind.TAGS]: ApiPath.ADMIN_TAGS,
}

export function listArtists(signal?: AbortSignal) {
  return apiClient.get<ListBody<Artist>>(ApiPath.ARTISTS, signal)
}

export function listSources(signal?: AbortSignal) {
  return apiClient.get<ListBody<Source>>(ApiPath.SOURCES, signal)
}

export function listTags(signal?: AbortSignal) {
  return apiClient.get<ListBody<Tag>>(ApiPath.TAGS, signal)
}

export function createTaxonomy(kind: TaxonomyKind, input: TaxonomyInput, signal?: AbortSignal) {
  return apiClient.post<TaxonomyItem>(adminPaths[kind], input, signal)
}

export function updateTaxonomy(
  kind: TaxonomyKind,
  id: number,
  input: TaxonomyInput,
  signal?: AbortSignal,
) {
  return apiClient.put<TaxonomyItem>(`${adminPaths[kind]}/${id}`, input, signal)
}

export function deleteTaxonomy(kind: TaxonomyKind, id: number, signal?: AbortSignal) {
  return apiClient.delete<void>(`${adminPaths[kind]}/${id}`, signal)
}
