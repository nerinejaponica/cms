import { useState, type ChangeEvent, type KeyboardEvent } from 'react'

import { Choice } from '@/common/constants/choice'
import { RelationsLabel } from '@/common/constants/label/relations'

function toSearchText(text: string) {
  return text.toLowerCase().replace(/[\s-]/g, '')
}

function toRank(label: string, keyword: string) {
  const names = label.split(' · ').map(toSearchText)
  if (names.includes(keyword)) return 0
  if (names.some((name) => name.startsWith(keyword))) return 1

  return 2
}

export function useChoiceSearchAction(
  legend: string,
  choices: { id: number; label: string; checked: boolean; onChange: () => void }[],
) {
  const [query, setQuery] = useState('')
  const keyword = toSearchText(query)

  const found = choices.filter((choice) => toSearchText(choice.label).includes(keyword))
  const matches = found
    .filter((choice) => !choice.checked)
    .sort((first, second) => toRank(first.label, keyword) - toRank(second.label, keyword))
  let results = matches.slice(0, Choice.SEARCH_LIMIT)
  if (keyword === '') results = []

  const hiddenCount = matches.length - results.length
  let emptyMessage = RelationsLabel.NOT_FOUND
  if (found.length > 0) emptyMessage = RelationsLabel.SELECTED

  function keepFormOpen(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== 'Enter' || event.nativeEvent.isComposing) return

    event.preventDefault()
  }

  const placeholder = `${RelationsLabel.SEARCH} ${legend.toLowerCase()}`

  return {
    selected: choices
      .filter((choice) => choice.checked)
      .map((choice) => ({
        id: choice.id,
        label: choice.label,
        removeProps: {
          'aria-label': `${RelationsLabel.REMOVE} ${choice.label}`,
          onClick: choice.onChange,
        },
      })),
    searchProps: {
      type: 'search',
      value: query,
      placeholder,
      'aria-label': placeholder,
      onKeyDown: keepFormOpen,
      onChange: (event: ChangeEvent<HTMLInputElement>) => setQuery(event.currentTarget.value),
    },
    results: results.map((choice) => ({
      id: choice.id,
      label: choice.label,
      onPick: () => {
        choice.onChange()
        setQuery('')
      },
    })),
    emptyMessage,
    notFoundProps: { hidden: keyword === '' || matches.length > 0 },
    moreMessage: `${hiddenCount} ${RelationsLabel.MORE}`,
    moreProps: { hidden: keyword === '' || hiddenCount === 0 },
  }
}
