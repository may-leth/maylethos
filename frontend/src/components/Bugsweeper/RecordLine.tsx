import { useTexts } from '../../i18n/useTexts.ts'
import TrophyIcon from '../Icons/TrophyIcon.tsx'
import type { RankingState } from './useRanking.ts'
import styles from './Bugsweeper.module.css'

type RecordLineProps = {
  ranking: RankingState
}

function RecordLine({ ranking }: RecordLineProps) {
  const texts = useTexts().bugsweeper
  if (ranking.status !== 'loaded') {
    return null
  }
  const [record] = ranking.entries
  return (
    <p className={styles.record}>
      <TrophyIcon />
      {record ? (
        <span>
          {texts.record}: <strong>{texts.secondsShort(record.seconds)}</strong> · {record.nickname}
        </span>
      ) : (
        <span>{texts.noRecord}</span>
      )}
    </p>
  )
}

export default RecordLine
