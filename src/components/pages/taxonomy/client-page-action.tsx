import { useEffect, useState } from 'react'

import { HttpStatusCode } from '@/common/constants/http-status-code'
import { TaxonomyLabel } from '@/common/constants/label/taxonomy'
import { Skeleton } from '@/common/constants/skeleton'
import { TaxonomyKind } from '@/common/constants/taxonomy'
import { ApiError } from '@/common/models/api-error'
import type { Artist, Source, Tag } from '@/common/models/taxonomy'
import { useSession } from '@/components/atoms/session-provider/action'
import { listArtists, listSources, listTags } from '@/data/taxonomy/taxonomy-api'
import { toErrorMessage } from '@/utils/error-message'

type Lists = { artists: Artist[]; sources: Source[]; tags: Tag[] }

const tabs = [
  { kind: TaxonomyKind.ARTISTS, label: TaxonomyLabel.ARTISTS },
  { kind: TaxonomyKind.SOURCES, label: TaxonomyLabel.SOURCES },
  { kind: TaxonomyKind.TAGS, label: TaxonomyLabel.TAGS },
]

const skeletonRows = Array.from({ length: Skeleton.TAXONOMY_ROWS }, (_, index) => index)

function toArtistRow({ id, slug, name_ja, name_romaji }: Artist) {
  return { id, slug, name: name_ja, lang: 'ja', romaji: name_romaji ?? '', detail: '' }
}

function toSourceRow(source: Source) {
  return { ...toArtistRow(source), detail: source.kind }
}

function toTagRow({ id, slug, name }: Tag) {
  return { id, slug, name, lang: undefined, romaji: '', detail: '' }
}

export function useTaxonomyClientPageAction() {
  const { signOut } = useSession()
  const [kind, setKind] = useState(TaxonomyKind.ARTISTS)
  const [lists, setLists] = useState<Lists>({ artists: [], sources: [], tags: [] })
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      try {
        const [artists, sources, tags] = await Promise.all([
          listArtists(controller.signal),
          listSources(controller.signal),
          listTags(controller.signal),
        ])
        setLists({ artists: artists.data, sources: sources.data, tags: tags.data })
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

    void load()

    return () => controller.abort()
  }, [signOut])

  const rowsByKind = {
    [TaxonomyKind.ARTISTS]: lists.artists.map(toArtistRow),
    [TaxonomyKind.SOURCES]: lists.sources.map(toSourceRow),
    [TaxonomyKind.TAGS]: lists.tags.map(toTagRow),
  }
  const rows = rowsByKind[kind]

  let title: string = TaxonomyLabel.EMPTY
  let description = TaxonomyLabel.EMPTY_DESCRIPTION
  let titleRole: string | undefined
  if (loadError !== '') {
    title = loadError
    description = TaxonomyLabel.FAILED_DESCRIPTION
    titleRole = 'alert'
  }

  return {
    tabs: tabs.map((tab) => ({
      key: tab.kind,
      label: tab.label,
      buttonProps: {
        'data-kind': tab.kind,
        'aria-pressed': tab.kind === kind,
        onClick: () => setKind(tab.kind),
      },
    })),
    folderProps: { 'data-kind': kind },
    rows,
    kindColumnProps: { hidden: kind !== TaxonomyKind.SOURCES },
    skeletonRows,
    skeletonProps: { hidden: !loading },
    loadingProps: { hidden: !loading },
    tableProps: { hidden: !loading && rows.length === 0 },
    emptyProps: { hidden: loading || rows.length > 0, title, description, titleRole },
  }
}
