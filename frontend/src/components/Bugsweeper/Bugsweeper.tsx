import { type CSSProperties, type MouseEvent, useEffect, useId, useRef, useState } from 'react'
import { bugsLeft, type Cell, isOver, newGame, reveal, toggleFlag } from '../../games/bugsweeper.ts'
import type { Texts } from '../../i18n/es.ts'
import { useTexts } from '../../i18n/useTexts.ts'
import BugIcon from '../Icons/BugIcon.tsx'
import Face from './Face.tsx'
import styles from './Bugsweeper.module.css'

type BugsweeperTexts = Texts['bugsweeper']

const TICK_MS = 1000
const MAX_SECONDS = 999

function display(value: number) {
  return String(Math.max(0, value)).padStart(3, '0')
}

function describe(cell: Cell, texts: BugsweeperTexts) {
  if (cell.flagged) {
    return texts.flagged
  }
  if (!cell.revealed) {
    return texts.hidden
  }
  if (cell.bug) {
    return texts.bug
  }
  return cell.neighbours === 0 ? texts.empty : texts.near(cell.neighbours)
}

function classOf(cell: Cell, hit: boolean) {
  if (!cell.revealed) {
    return cell.flagged ? `${styles.cell} ${styles.flag}` : styles.cell
  }
  const near = styles[`near${cell.neighbours}`] ?? ''
  return `${styles.cell} ${styles.revealed} ${near} ${hit ? styles.hit : ''}`
}

function contentOf(cell: Cell) {
  if (cell.flagged) {
    return '⚑'
  }
  if (!cell.revealed) {
    return ''
  }
  if (cell.bug) {
    return <BugIcon />
  }
  return cell.neighbours === 0 ? '' : cell.neighbours
}

function Bugsweeper() {
  const texts = useTexts().bugsweeper
  const dialogTitleId = useId()
  const dialogMessageId = useId()
  const playAgainRef = useRef<HTMLButtonElement>(null)
  const [game, setGame] = useState(newGame)
  const [seconds, setSeconds] = useState(0)
  const [flagMode, setFlagMode] = useState(false)
  const over = isOver(game)
  const skill = game.hit === undefined ? undefined : texts.skills[game.hit % texts.skills.length]

  useEffect(() => {
    if (game.status !== 'playing') {
      return
    }
    const intervalId = setInterval(
      () => setSeconds((current) => Math.min(current + 1, MAX_SECONDS)),
      TICK_MS,
    )
    return () => clearInterval(intervalId)
  }, [game.status])

  useEffect(() => {
    if (over) {
      playAgainRef.current!.focus()
    }
  }, [over])

  function restart() {
    setGame(newGame())
    setSeconds(0)
  }

  function press(index: number) {
    setGame((current) => (flagMode ? toggleFlag(current, index) : reveal(current, index)))
  }

  function flag(event: MouseEvent, index: number) {
    event.preventDefault()
    setGame((current) => toggleFlag(current, index))
  }

  return (
    <div className={styles.game}>
      <div className={styles.frame}>
        <div className={styles.panel}>
          <span
            className={styles.counter}
            role="img"
            aria-label={`${texts.bugsLeft}: ${bugsLeft(game)}`}
          >
            {display(bugsLeft(game))}
          </span>
          <button
            type="button"
            className={styles.face}
            aria-label={texts.newGame}
            onClick={restart}
          >
            <Face status={game.status} />
          </button>
          <span className={styles.counter} role="img" aria-label={`${texts.seconds}: ${seconds}`}>
            {display(seconds)}
          </span>
        </div>
        <div className={styles.boardFrame}>
          <div
            className={styles.board}
            role="group"
            aria-label={texts.board}
            style={{ '--columns': game.columns } as CSSProperties}
          >
            {game.cells.map((cell, index) => (
              <button
                key={index}
                type="button"
                className={classOf(cell, index === game.hit)}
                aria-label={texts.cell(
                  Math.floor(index / game.columns) + 1,
                  (index % game.columns) + 1,
                  describe(cell, texts),
                )}
                onClick={() => press(index)}
                onContextMenu={(event) => flag(event, index)}
              >
                {contentOf(cell)}
              </button>
            ))}
          </div>
          {over && (
            <div
              className={styles.dialog}
              role="alertdialog"
              aria-labelledby={dialogTitleId}
              aria-describedby={dialogMessageId}
            >
              <h3 id={dialogTitleId} className={styles.dialogTitle}>
                {skill ? texts.lostTitle : texts.wonTitle}
              </h3>
              <div className={styles.dialogBody}>
                <p id={dialogMessageId}>
                  {skill ? (
                    <>
                      {texts.hit} <strong>{skill.name}</strong>. {skill.fact}
                    </>
                  ) : (
                    texts.won
                  )}
                </p>
                <button
                  ref={playAgainRef}
                  type="button"
                  className={styles.playAgain}
                  onClick={restart}
                >
                  {texts.playAgain}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      <button
        type="button"
        className={styles.flagMode}
        aria-pressed={flagMode}
        disabled={over}
        onClick={() => setFlagMode((current) => !current)}
      >
        {texts.flagMode}
      </button>
      <p className={styles.hint}>{texts.hint}</p>
    </div>
  )
}

export default Bugsweeper
