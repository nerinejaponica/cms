import { LyricsLabel } from '@/common/constants/label/lyrics'
import type { Footnote, StanzaForm } from '@/common/models/lyrics'

import { getLyricsPreviewAction } from './action'
import Markup from '@/components/atoms/lyrics-markup'
import styles from './styles.module.css'

export type LyricsPreviewProps = {
  stanzas: StanzaForm[]
  footnotes: Footnote[]
  hidden: boolean
}

export default function LyricsPreview({ stanzas, footnotes, hidden }: LyricsPreviewProps) {
  const action = getLyricsPreviewAction(stanzas)

  return (
    <section className={styles.preview} aria-label={LyricsLabel.PREVIEW} hidden={hidden}>
      {action.stanzas.map((stanza) => (
        <div key={stanza.key} className={styles.stanza}>
          {stanza.groups.map((group) => (
            <div key={group.key} className={styles.group}>
              <div className={styles.lines}>
                {group.lines.map((line) => (
                  <div key={line.key} className={styles.line}>
                    <p lang="ja">
                      <Markup segments={line.japanese} />
                    </p>
                    <p className={styles.romaji}>
                      <Markup segments={line.romaji} />
                    </p>
                  </div>
                ))}
              </div>
              <p>
                <Markup segments={group.translation} />
              </p>
            </div>
          ))}
        </div>
      ))}
      <ol className={styles.footnotes} aria-label={LyricsLabel.FOOTNOTES}>
        {footnotes.map((footnote) => (
          <li key={footnote.id} value={footnote.id}>
            {footnote.text}
          </li>
        ))}
      </ol>
    </section>
  )
}
