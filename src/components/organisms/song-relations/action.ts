import { useEffect, useState } from 'react'

import { HttpStatusCode } from '@/common/constants/http-status-code'
import { RelationsLabel } from '@/common/constants/label/relations'
import { ApiError } from '@/common/models/api-error'
import type { Artist, Source, Tag } from '@/common/models/taxonomy'
import { useSession } from '@/components/atoms/session-provider/action'
import { getSongRelations, updateSongRelations } from '@/data/songs/songs-api'
import { listArtists, listSources, listTags } from '@/data/taxonomy/taxonomy-api'
import { toErrorMessage } from '@/utils/error-message'

type Options = { artists: Artist[]; sources: Source[]; tags: Tag[] }
type Selected = { artists: number[]; sources: number[]; tags: number[] }

function toIds(items: { id: number }[]) {
  return items.map((item) => item.id)
}

function toName({ name_ja, name_romaji }: Artist) {
  if (name_romaji === null) return name_ja

  return `${name_ja} · ${name_romaji}`
}

export function useSongRelationsAction(songId?: number) {
  const { signOut } = useSession()
  const [options, setOptions] = useState<Options>({ artists: [], sources: [], tags: [] })
  const [selected, setSelected] = useState<Selected>({ artists: [], sources: [], tags: [] })
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    if (songId === undefined) return

    const controller = new AbortController()

    async function load(id: number) {
      try {
        const [artists, sources, tags, song] = await Promise.all([
          listArtists(controller.signal),
          listSources(controller.signal),
          listTags(controller.signal),
          getSongRelations(id, controller.signal),
        ])
        setOptions({ artists: artists.data, sources: sources.data, tags: tags.data })
        setSelected({
          artists: toIds(song.artists),
          sources: toIds(song.sources),
          tags: toIds(song.tags),
        })
      } catch (error) {
        if (controller.signal.aborted) return
        if (error instanceof ApiError && error.status === HttpStatusCode.UNAUTHORIZED) {
          signOut()
          return
        }

        setLoadError(toErrorMessage(error))
      }

      setLoading(false)
    }

    void load(songId)

    return () => controller.abort()
  }, [songId, signOut])

  async function save() {
    if (songId === undefined || loading || loadError !== '') return

    await updateSongRelations(songId, {
      artist_ids: selected.artists,
      source_ids: selected.sources,
      tag_ids: selected.tags,
    })
  }

  function toggle(kind: keyof Selected, id: number) {
    setSelected((current) => {
      const ids = current[kind].filter((item) => item !== id)
      if (ids.length === current[kind].length) ids.push(id)

      return { ...current, [kind]: ids }
    })
  }

  function toGroup<T extends { id: number }>(
    kind: keyof Selected,
    legend: RelationsLabel,
    items: T[],
    toLabel: (item: T) => string,
  ) {
    return {
      legend,
      emptyProps: { hidden: items.length > 0 },
      choices: items.map((item) => ({
        id: item.id,
        label: toLabel(item),
        checked: selected[kind].includes(item.id),
        onChange: () => toggle(kind, item.id),
      })),
    }
  }

  return {
    save,
    viewProps: {
      artists: toGroup('artists', RelationsLabel.ARTISTS, options.artists, toName),
      sources: toGroup('sources', RelationsLabel.SOURCES, options.sources, toName),
      tags: toGroup('tags', RelationsLabel.TAGS, options.tags, (tag) => tag.name),
      loadingProps: { hidden: !loading },
      contentProps: { hidden: loading || loadError !== '' },
      errorProps: { hidden: loadError === '' },
      loadError,
      hidden: songId === undefined,
    },
  }
}
