import { type CSSProperties, type MouseEvent, useEffect, useState } from 'react'
import { bugsLeft, type Cell, isOver, newGame, reveal, toggleFlag } from '../../games/bugsweeper.ts'
import type { Texts } from '../../i18n/es.ts'
import { useTexts } from '../../i18n/useTexts.ts'
import styles from './Bugsweeper.module.css'

type BugsweeperTexts = Texts['bugsweeper']

const TICK_MS = 1000
const MAX_SECONDS = 999
const FACES = { ready: '🙂', playing: '🙂', won: '😎', lost: '😵' }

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
    return '🐛'
  }
  return cell.neighbours === 0 ? '' : cell.neighbours
}

function Bugsweeper() {
  const texts = useTexts().bugsweeper
  const [game, setGame] = useState(newGame)
  const [seconds, setSeconds] = useState(0)
  const [flagMode, setFlagMode] = useState(false)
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
      <div className={styles.panel}>
        <span
          className={styles.counter}
          role="img"
          aria-label={`${texts.bugsLeft}: ${bugsLeft(game)}`}
        >
          {display(bugsLeft(game))}
        </span>
        <button type="button" className={styles.face} aria-label={texts.newGame} onClick={restart}>
          <span aria-hidden="true">{FACES[game.status]}</span>
        </button>
        <span className={styles.counter} role="img" aria-label={`${texts.seconds}: ${seconds}`}>
          {display(seconds)}
        </span>
      </div>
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
      <button
        type="button"
        className={styles.flagMode}
        aria-pressed={flagMode}
        disabled={isOver(game)}
        onClick={() => setFlagMode((current) => !current)}
      >
        {texts.flagMode}
      </button>
      <p role="status" className={styles.result}>
        {game.status === 'won' && texts.won}
        {skill && (
          <>
            {texts.hit} <strong>{skill.name}</strong>. {skill.fact}
          </>
        )}
      </p>
      <p className={styles.hint}>{texts.hint}</p>
    </div>
  )
}

export default Bugsweeper
