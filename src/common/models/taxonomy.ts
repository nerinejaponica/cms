export type Artist = {
  id: number
  slug: string
  name_ja: string
  name_romaji: string | null
}

export type Source = Artist & {
  kind: string
}

export type Tag = {
  id: number
  slug: string
  name: string
}

export type ListBody<T> = {
  data: T[]
}

export type SongRelations = {
  artists: Artist[]
  sources: Source[]
  tags: Tag[]
}

export type SongRelationsInput = {
  artist_ids: number[]
  source_ids: number[]
  tag_ids: number[]
}

export type ArtistInput = Omit<Artist, 'id'>

export type SourceInput = Omit<Source, 'id'>

export type TagInput = Omit<Tag, 'id'>

export type TaxonomyInput = ArtistInput | SourceInput | TagInput

export type TaxonomyItem = Artist | Source | Tag
