import { useEffect, useId, useRef } from 'react'
import type { FinishedGame, SavedScore, SaveResult } from '../../api/bugsweeper.ts'
import type { Texts } from '../../i18n/es.ts'
import { useTexts } from '../../i18n/useTexts.ts'
import ScoreForm from './ScoreForm.tsx'
import styles from './Bugsweeper.module.css'

type BugsweeperTexts = Texts['bugsweeper']
type Skill = BugsweeperTexts['skills'][number]

type ResultDialogProps = {
  skill?: Skill
  finished?: FinishedGame
  saved?: SavedScore
  onSave: (nickname: string) => Promise<SaveResult>
  onSaved: (score: SavedScore) => void
  onShowRanking: () => void
  onPlayAgain: () => void
}

function titleOf(texts: BugsweeperTexts, skill?: Skill, finished?: FinishedGame) {
  if (skill) {
    return texts.lostTitle
  }
  return finished?.newRecord ? texts.newRecordTitle : texts.wonTitle
}

function messageOf(texts: BugsweeperTexts, skill?: Skill, finished?: FinishedGame) {
  if (skill) {
    return (
      <>
        {texts.hit} <strong>{skill.name}</strong>. {skill.fact}
      </>
    )
  }
  if (!finished) {
    return texts.won
  }
  return finished.newRecord ? texts.newRecord(finished.seconds) : texts.wonIn(finished.seconds)
}

function savedMessage(texts: BugsweeperTexts, saved: SavedScore) {
  return saved.improved
    ? texts.saved(saved.nickname, saved.seconds)
    : texts.notImproved(saved.nickname, saved.seconds)
}

function ResultDialog(props: ResultDialogProps) {
  const { skill, finished, saved, onSave, onSaved, onShowRanking, onPlayAgain } = props
  const texts = useTexts().bugsweeper
  const titleId = useId()
  const messageId = useId()
  const playAgainRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    playAgainRef.current!.focus()
  }, [])

  return (
    <div
      className={styles.dialog}
      role="alertdialog"
      aria-labelledby={titleId}
      aria-describedby={messageId}
    >
      <h3 id={titleId} className={styles.dialogTitle}>
        {titleOf(texts, skill, finished)}
      </h3>
      <div className={styles.dialogBody}>
        <p id={messageId}>{messageOf(texts, skill, finished)}</p>
        {finished && !saved && <ScoreForm onSave={onSave} onSaved={onSaved} />}
        {saved && (
          <>
            <p>{savedMessage(texts, saved)}</p>
            <button type="button" className={styles.playAgain} onClick={onShowRanking}>
              {texts.viewRanking}
            </button>
          </>
        )}
        <button ref={playAgainRef} type="button" className={styles.playAgain} onClick={onPlayAgain}>
          {texts.playAgain}
        </button>
      </div>
    </div>
  )
}

export default ResultDialog
