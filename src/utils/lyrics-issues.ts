import { LyricsLabel } from '@/common/constants/label/lyrics'
import type { LyricsIssue, StanzaErrors, StanzaForm } from '@/common/models/lyrics'

const linePath = /^stanzas\[(\d+)\]\.lines\[(\d+)\]\.ja$/
const translationPath = /^stanzas\[(\d+)\]\.translations/

function isIssue(value: unknown): value is LyricsIssue {
  if (typeof value !== 'object' || value === null) return false
  if (!('path' in value) || !('message' in value)) return false

  return typeof value.path === 'string' && typeof value.message === 'string'
}

function toIssues(details: unknown) {
  if (typeof details !== 'object' || details === null) return []
  if (!('lyrics' in details) || !Array.isArray(details.lyrics)) return []

  return details.lyrics.filter(isIssue)
}

function join(current: string, next: string) {
  return `${current} ${next}`.trim()
}

export function toLyricsErrors(details: unknown, stanzas: StanzaForm[]) {
  const byStanza: Record<number, StanzaErrors> = {}
  const general: string[] = []

  function errorsOf(index: string) {
    const key = stanzas[Number(index)]?.key
    if (key === undefined) return

    byStanza[key] ??= { japanese: '', translation: '' }
    return byStanza[key]
  }

  for (const { path, message } of toIssues(details)) {
    const line = linePath.exec(path)
    const translation = translationPath.exec(path)
    const lineErrors = line && errorsOf(line[1])
    const translationErrors = translation && errorsOf(translation[1])

    if (lineErrors) {
      const text = `${LyricsLabel.LINE} ${Number(line[2]) + 1}: ${message}.`
      lineErrors.japanese = join(lineErrors.japanese, text)
      continue
    }
    if (translationErrors) {
      translationErrors.translation = LyricsLabel.MISMATCH
      continue
    }

    general.push(message)
  }

  return { byStanza, general }
}
