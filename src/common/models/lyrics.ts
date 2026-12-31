export type LyricsLine = {
  ja: string
  romaji: string
}

export type LyricsTranslation = {
  span: number
  text: string
}

export type LyricsStanza = {
  lines: LyricsLine[]
  translations: LyricsTranslation[]
}

export type LyricsDocument = {
  schemaVersion: number
  stanzas: LyricsStanza[]
}

export type Footnote = {
  id: number
  text: string
}

export type LyricsInput = {
  lyrics: LyricsDocument
  footnotes: Footnote[]
}

export type SongLyrics = LyricsInput & {
  id: number
  title_ja: string
}

export type LyricsIssue = {
  path: string
  message: string
}

export type StanzaErrors = {
  japanese: string
  translation: string
}

export type SavedLyrics = LyricsInput & {
  id: number
  warnings: LyricsIssue[]
}

export type StanzaForm = {
  key: number
  japanese: string
  romaji: string
  translation: string
}
