import type { StanzaForm } from '@/common/models/lyrics'
import { toLines, toTranslations } from '@/utils/lyrics-form'
import { toSegments } from '@/utils/lyrics-markup'

function toStanzaPreview(stanza: StanzaForm) {
  const lines = toLines(stanza).map((line, index) => ({
    key: index,
    japanese: toSegments(line.ja),
    romaji: toSegments(line.romaji),
  }))
  let start = 0
  const groups = toTranslations(stanza).map((translation, index) => {
    const end = start + translation.span
    const group = {
      key: index,
      lines: lines.slice(start, end),
      translation: toSegments(translation.text),
    }
    start = end
    return group
  })
  if (start < lines.length)
    groups.push({ key: groups.length, lines: lines.slice(start), translation: [] })

  return { key: stanza.key, groups }
}

export function getLyricsPreviewAction(stanzas: StanzaForm[]) {
  return { stanzas: stanzas.map(toStanzaPreview) }
}
