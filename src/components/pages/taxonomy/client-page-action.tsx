import { useCallback, useEffect, useState } from 'react'

import { HttpStatusCode } from '@/common/constants/http-status-code'
import { TaxonomyLabel } from '@/common/constants/label/taxonomy'
import { Skeleton } from '@/common/constants/skeleton'
import { TaxonomyKind } from '@/common/constants/taxonomy'
import { ApiError } from '@/common/models/api-error'
import type { Artist, Source, Tag, TaxonomyItem } from '@/common/models/taxonomy'
import { useSession } from '@/components/atoms/session-provider/action'
import type { TaxonomyRemoval } from '@/components/organisms/taxonomy-delete-dialog/action'
import type { TaxonomyTarget } from '@/components/organisms/taxonomy-form-dialog/action'
import { listArtists, listSources, listTags } from '@/data/taxonomy/taxonomy-api'
import { toErrorMessage } from '@/utils/error-message'

type Lists = { artists: Artist[]; sources: Source[]; tags: Tag[] }

const tabs = [
  { kind: TaxonomyKind.ARTISTS, label: TaxonomyLabel.ARTISTS },
  { kind: TaxonomyKind.SOURCES, label: TaxonomyLabel.SOURCES },
  { kind: TaxonomyKind.TAGS, label: TaxonomyLabel.TAGS },
]

const addLabels = {
  [TaxonomyKind.ARTISTS]: TaxonomyLabel.ADD_ARTIST,
  [TaxonomyKind.SOURCES]: TaxonomyLabel.ADD_SOURCE,
  [TaxonomyKind.TAGS]: TaxonomyLabel.ADD_TAG,
}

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

  const [target, setTarget] = useState<TaxonomyTarget | null>(null)
  const [dialogKey, setDialogKey] = useState(0)
  const [removal, setRemoval] = useState<TaxonomyRemoval | null>(null)
  const [notice, setNotice] = useState('')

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

  const onSaved = (savedKind: TaxonomyKind, saved: TaxonomyItem) => {
    setLists((current) => {
      const items: TaxonomyItem[] = current[savedKind]
      let next = items.map((item) => {
        if (item.id !== saved.id) return item

        return saved
      })
      if (!items.some((item) => item.id === saved.id)) next = [...items, saved]

      return { ...current, [savedKind]: next }
    })
    setTarget(null)
    setNotice(TaxonomyLabel.SAVED)
  }

  const onDialogClose = useCallback(() => setTarget(null), [])
  const onNoticeClose = useCallback(() => setNotice(''), [])

  const onDeleted = (deletedKind: TaxonomyKind, id: number) => {
    setLists((current) => {
      const items: TaxonomyItem[] = current[deletedKind]

      return { ...current, [deletedKind]: items.filter((item) => item.id !== id) }
    })
  }

  const onDeleteClose = useCallback(() => setRemoval(null), [])

  function openDialog(next: TaxonomyTarget) {
    setDialogKey((current) => current + 1)
    setTarget(next)
  }

  const rowsByKind = {
    [TaxonomyKind.ARTISTS]: lists.artists.map(toArtistRow),
    [TaxonomyKind.SOURCES]: lists.sources.map(toSourceRow),
    [TaxonomyKind.TAGS]: lists.tags.map(toTagRow),
  }
  const items: TaxonomyItem[] = lists[kind]
  const rows = rowsByKind[kind].map((row) => {
    const menuId = `taxonomy-actions-${kind}-${row.id}`
    const hideMenu = { popoverTarget: menuId, popoverTargetAction: 'hide' as const }

    return {
      ...row,
      menuId,
      triggerProps: {
        popoverTarget: menuId,
        'aria-label': `${TaxonomyLabel.ACTION} ${row.name}`,
        style: { anchorName: `--${menuId}` },
      },
      menuProps: { style: { positionAnchor: `--${menuId}` } },
      editProps: {
        ...hideMenu,
        'aria-label': `${TaxonomyLabel.EDIT} ${row.name}`,
        onClick: () => openDialog({ kind, item: items.find((item) => item.id === row.id) }),
      },
      deleteProps: {
        ...hideMenu,
        'aria-label': `${TaxonomyLabel.DELETE} ${row.name}`,
        onClick: () => setRemoval({ kind, id: row.id, name: row.name }),
      },
    }
  })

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
    addLabel: addLabels[kind],
    addProps: { disabled: loading || loadError !== '', onClick: () => openDialog({ kind }) },
    dialogKey,
    dialogProps: { target, onClose: onDialogClose, onSaved },
    deleteDialogProps: { removal, onClose: onDeleteClose, onDeleted },
    notice,
    onNoticeClose,
    rows,
    kindColumnProps: { hidden: kind !== TaxonomyKind.SOURCES },
    skeletonRows,
    skeletonProps: { hidden: !loading },
    loadingProps: { hidden: !loading },
    tableProps: { hidden: !loading && rows.length === 0 },
    emptyProps: { hidden: loading || rows.length > 0, title, description, titleRole },
  }
}
