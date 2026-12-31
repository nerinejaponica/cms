import { IconPath } from '@/common/constants/icon-path'
import { LyricsLabel } from '@/common/constants/label/lyrics'
import type { Footnote } from '@/common/models/lyrics'
import Icon from '@/components/atoms/icon'
import Input from '@/components/atoms/input'

import { getLyricsFootnotesAction } from './action'
import styles from './styles.module.css'

export type LyricsFootnotesProps = {
  footnotes: Footnote[]
  lastId: number
  onChange: (footnotes: Footnote[]) => void
}

export default function LyricsFootnotes({ footnotes, lastId, onChange }: LyricsFootnotesProps) {
  const action = getLyricsFootnotesAction(footnotes, lastId, onChange)

  return (
    <section className={styles.footnotes} aria-label={LyricsLabel.FOOTNOTES}>
      <h2 className={styles.title}>{LyricsLabel.FOOTNOTES}</h2>
      <p className={styles.hint}>{LyricsLabel.FOOTNOTES_HINT}</p>
      <ul className={styles.list}>
        {action.rows.map((row) => (
          <li key={row.id} className={styles.row}>
            <code className={styles.marker}>{row.marker}</code>
            <div className={styles.text}>
              <Input {...row.textProps} />
            </div>
            <button type="button" className={styles.remove} {...row.removeProps}>
              <Icon path={IconPath.CLOSE} />
            </button>
          </li>
        ))}
      </ul>
      <button type="button" className={styles.add} onClick={action.onAdd}>
        {LyricsLabel.ADD_FOOTNOTE}
      </button>
    </section>
  )
}
