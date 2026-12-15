import { useEffect, useId, useRef } from 'react'
import type { RankingEntry } from '../../api/bugsweeper.ts'
import { useTexts } from '../../i18n/useTexts.ts'
import TrophyIcon from '../Icons/TrophyIcon.tsx'
import type { RankingState } from './useRanking.ts'
import styles from './Bugsweeper.module.css'

type RankingViewProps = {
  ranking: RankingState
  highlight?: string
  onBack: () => void
}

function rowClass(entry: RankingEntry, mine: boolean) {
  if (entry.position === 1) {
    return styles.first
  }
  return mine ? styles.mine : undefined
}

function RankingTable({ entries, highlight }: { entries: RankingEntry[]; highlight?: string }) {
  const texts = useTexts().bugsweeper
  const mine = highlight?.toLowerCase()
  return (
    <div className={styles.rankingFrame}>
      <table className={styles.ranking}>
        <thead>
          <tr>
            <th scope="col">{texts.position}</th>
            <th scope="col">{texts.nickname}</th>
            <th scope="col">{texts.time}</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => {
            const isMine = entry.nickname.toLowerCase() === mine
            return (
              <tr key={entry.position} className={rowClass(entry, isMine)}>
                <td>
                  {entry.position === 1 ? <TrophyIcon label={texts.record} /> : entry.position}
                </td>
                <th scope="row">
                  {entry.nickname}
                  {isMine && ` (${texts.you})`}
                </th>
                <td>{texts.secondsShort(entry.seconds)}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function RankingContent({ ranking, highlight }: Omit<RankingViewProps, 'onBack'>) {
  const texts = useTexts().bugsweeper
  if (ranking.status === 'loading') {
    return <p role="status">{texts.loadingRanking}</p>
  }
  if (ranking.status === 'unavailable') {
    return <p role="alert">{texts.rankingUnavailable}</p>
  }
  if (ranking.entries.length === 0) {
    return <p>{texts.emptyRanking}</p>
  }
  return <RankingTable entries={ranking.entries} highlight={highlight} />
}

function RankingView({ ranking, highlight, onBack }: RankingViewProps) {
  const texts = useTexts().bugsweeper
  const titleId = useId()
  const backRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    backRef.current!.focus()
  }, [])

  return (
    <section className={styles.rankingView} aria-labelledby={titleId}>
      <h3 id={titleId} className={styles.rankingTitle}>
        {texts.rankingTitle}
      </h3>
      <RankingContent ranking={ranking} highlight={highlight} />
      <p className={styles.rankingNote}>{texts.bestPerNickname}</p>
      <button ref={backRef} type="button" className={styles.playAgain} onClick={onBack}>
        {texts.backToGame}
      </button>
    </section>
  )
}

export default RankingView
