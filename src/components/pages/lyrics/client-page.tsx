import { Link } from 'react-router'

import { IconPath } from '@/common/constants/icon-path'
import { LyricsLabel } from '@/common/constants/label/lyrics'
import { SongLabel } from '@/common/constants/label/songs'
import { RoutePath } from '@/common/constants/route-path'
import Button from '@/components/atoms/button'
import Icon from '@/components/atoms/icon'
import ToastMessage from '@/components/atoms/toast'
import EmptyState from '@/components/molecules/empty-state'
import LyricsFootnotes from '@/components/organisms/lyrics-footnotes'
import LyricsPreview from '@/components/organisms/lyrics-preview'
import LyricsStanza from '@/components/organisms/lyrics-stanza'
import SongFormSkeleton from '@/components/organisms/song-form-skeleton'

import { useLyricsClientPageAction } from './client-page-action'
import styles from './styles.module.css'

export default function LyricsClientPage() {
  const action = useLyricsClientPageAction()

  return (
    <main className={styles.content}>
      <header className={styles.heading}>
        <Link className={styles.back} to={RoutePath.SONGS} aria-label={SongLabel.BACK}>
          <Icon path={IconPath.CHEVRON_LEFT} />
        </Link>
        <div>
          <p className={styles.eyebrow}>{LyricsLabel.TITLE}</p>
          <h1 {...action.titleProps}>{action.title}</h1>
        </div>
      </header>
      <SongFormSkeleton {...action.loadingProps} />
      <EmptyState {...action.failedProps} />
      <form className={styles.form} noValidate onSubmit={action.onSubmit} {...action.formProps}>
        <div className={styles.tabs}>
          <button type="button" className={styles.tab} {...action.editTabProps}>
            {LyricsLabel.EDIT}
          </button>
          <button type="button" className={styles.tab} {...action.previewTabProps}>
            {LyricsLabel.PREVIEW}
          </button>
        </div>
        <p className={styles.empty} {...action.emptyProps}>
          {LyricsLabel.EMPTY_HINT}
        </p>
        <div className={styles.editor} {...action.editorProps}>
          {action.stanzas.map((stanza, index) => (
            <LyricsStanza
              key={stanza.key}
              stanza={stanza}
              number={index + 1}
              errors={action.stanzaErrors[stanza.key]}
              onChange={action.onStanzaChange}
              onRemove={action.onStanzaRemove}
            />
          ))}
          <button type="button" className={styles.add} onClick={action.onAddStanza}>
            {LyricsLabel.ADD_STANZA}
          </button>
          <LyricsFootnotes footnotes={action.footnotes} onChange={action.onFootnotesChange} />
        </div>
        <LyricsPreview
          stanzas={action.stanzas}
          footnotes={action.footnotes}
          hidden={action.previewHidden}
        />
        <ul className={styles.errors} role="alert">
          {action.generalErrors.map((error) => (
            <li key={error.key}>{error.message}</li>
          ))}
        </ul>
        <div role="status" className={styles.warnings} {...action.warningsProps}>
          <p>{LyricsLabel.WARNINGS}</p>
          <ul>
            {action.warnings.map((warning) => (
              <li key={warning.key}>{warning.message}</li>
            ))}
          </ul>
        </div>
        <div className={styles.actions}>
          <Link className={styles.cancel} to={RoutePath.SONGS}>
            {SongLabel.CANCEL}
          </Link>
          <Button type="submit" className={styles.submit} loading={action.saving}>
            {action.submitLabel}
          </Button>
        </div>
      </form>
      <ToastMessage {...action.toast} onClose={action.onToastClose} />
    </main>
  )
}
