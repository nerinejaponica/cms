import type {
  Footnote,
  LyricsDocument,
  LyricsLine,
  LyricsStanza,
  LyricsTranslation,
  StanzaForm,
} from '@/common/models/lyrics'

let lastKey = 0

function nextKey() {
  lastKey += 1
  return lastKey
}

export function createStanzaForm(): StanzaForm {
  return { key: nextKey(), japanese: '', romaji: '', translation: '' }
}

const continuation = '^'

function toTranslationText(translations: LyricsTranslation[]) {
  return translations
    .flatMap(({ span, text }) => [
      text.replace(/\n/g, ' '),
      ...Array<string>(Math.max(0, span - 1)).fill(continuation),
    ])
    .join('\n')
}

export function toStanzaForms(document: LyricsDocument): StanzaForm[] {
  return document.stanzas.map((stanza) => ({
    key: nextKey(),
    japanese: stanza.lines.map((line) => line.ja).join('\n'),
    romaji: stanza.lines.map((line) => line.romaji).join('\n'),
    translation: toTranslationText(stanza.translations),
  }))
}

function splitLines(text: string) {
  return text.replace(/\n+$/, '').split('\n')
}

export function toLines({ japanese, romaji }: StanzaForm): LyricsLine[] {
  const ja = splitLines(japanese)
  const latin = splitLines(romaji)
  const length = Math.max(ja.length, latin.length)

  return Array.from({ length }, (_, index) => ({ ja: ja[index] ?? '', romaji: latin[index] ?? '' }))
}

export function toTranslations({ translation }: StanzaForm) {
  const translations: LyricsTranslation[] = []

  for (const text of splitLines(translation)) {
    const previous = translations.at(-1)
    if (text.trim() !== continuation || previous === undefined) {
      translations.push({ span: 1, text })
      continue
    }

    previous.span += 1
  }

  return translations
}

function toStanza(form: StanzaForm): LyricsStanza {
  const lines = toLines(form)
  const translations = toTranslations(form)
  const covered = translations.reduce((total, { span }) => total + span, 0)
  const untranslated = Array.from({ length: Math.max(0, lines.length - covered) }, () => ({
    span: 1,
    text: '',
  }))

  return { lines, translations: [...translations, ...untranslated] }
}

export function withoutBlankStanzas(forms: StanzaForm[]) {
  return forms.filter(({ japanese, romaji, translation }) =>
    [japanese, romaji, translation].some((text) => text.trim() !== ''),
  )
}

export function toStanzas(forms: StanzaForm[]): LyricsStanza[] {
  return forms.map(toStanza)
}

export function toLastFootnoteId(footnotes: Footnote[], previous = 0) {
  return Math.max(previous, ...footnotes.map((footnote) => footnote.id))
}
