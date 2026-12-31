import { IconPath } from '@/common/constants/icon-path'
import { LyricsLabel } from '@/common/constants/label/lyrics'
import type { StanzaErrors, StanzaForm } from '@/common/models/lyrics'
import Icon from '@/components/atoms/icon'
import Textarea from '@/components/atoms/textarea'

import { getLyricsStanzaAction } from './action'
import styles from './styles.module.css'

export type LyricsStanzaProps = {
  stanza: StanzaForm
  number: number
  errors?: StanzaErrors
  onChange: (stanza: StanzaForm) => void
  onRemove: (key: number) => void
}

export default function LyricsStanza({
  stanza,
  number,
  errors,
  onChange,
  onRemove,
}: LyricsStanzaProps) {
  const action = getLyricsStanzaAction(stanza, number, onChange, errors)

  return (
    <section className={styles.stanza} aria-label={action.name}>
      <header className={styles.heading}>
        <h2 className={styles.title}>{action.name}</h2>
        <button
          type="button"
          className={styles.remove}
          aria-label={`${LyricsLabel.REMOVE} ${action.name}`}
          onClick={() => onRemove(stanza.key)}
        >
          <Icon path={IconPath.TRASH} />
        </button>
      </header>
      <div className={styles.columns}>
        <div className={styles.column}>
          <span className={styles.subtitle} aria-hidden="true">
            {action.japanese.label}
          </span>
          <Textarea lang="ja" {...action.japanese.control} />
          <p className={styles.count}>{action.japanese.count}</p>
          <p className={styles.error} role="alert" {...action.japanese.errorProps}>
            {action.japanese.error}
          </p>
        </div>
        <div className={styles.column}>
          <span className={styles.subtitle} aria-hidden="true">
            {action.romaji.label}
          </span>
          <Textarea {...action.romaji.control} />
          <p className={styles.count}>{action.romaji.count}</p>
          <p className={styles.error} role="alert" {...action.romaji.errorProps}>
            {action.romaji.error}
          </p>
        </div>
        <div className={styles.column}>
          <span className={styles.subtitle} aria-hidden="true">
            {action.translation.label}
          </span>
          <Textarea {...action.translation.control} />
          <p className={styles.count}>{action.translation.count}</p>
          <p className={styles.error} role="alert" {...action.translation.errorProps}>
            {action.translation.error}
          </p>
        </div>
      </div>
      <p className={styles.hint}>{LyricsLabel.LINE_HINT}</p>
    </section>
  )
}
