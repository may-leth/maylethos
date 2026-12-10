import DuckIcon from '../Icons/DuckIcon.tsx'
import styles from './DuckFlock.module.css'

const DUCKS = [
  [8, 70, 0],
  [18, 40, 0.3],
  [30, 75, 0.6],
  [42, 30, 0.2],
  [55, 65, 0.5],
  [66, 35, 0.1],
  [78, 70, 0.4],
  [88, 45, 0.7],
  [24, 15, 0.8],
  [60, 12, 0.35],
  [92, 18, 0.55],
  [4, 30, 0.65],
]

function DuckFlock() {
  return (
    <div className={styles.flock} aria-hidden="true" data-testid="duck-flock">
      {DUCKS.map(([left, top, delay]) => (
        <DuckIcon
          key={`${left}-${top}`}
          className={styles.duck}
          style={{ left: `${left}%`, top: `${top}%`, animationDelay: `${delay}s` }}
        />
      ))}
    </div>
  )
}

export default DuckFlock
