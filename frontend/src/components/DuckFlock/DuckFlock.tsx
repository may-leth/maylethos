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
        <svg
          key={`${left}-${top}`}
          className={styles.duck}
          style={{ left: `${left}%`, top: `${top}%`, animationDelay: `${delay}s` }}
          viewBox="0 0 16 16"
        >
          <rect x="5" y="2" width="5" height="5" fill="#ffd43b" />
          <rect x="10" y="4" width="3" height="2" fill="#ff8c1a" />
          <rect x="8" y="3" width="1" height="1" fill="#000" />
          <rect x="2" y="7" width="11" height="6" fill="#ffd43b" />
          <rect x="3" y="13" width="9" height="1" fill="#e0a800" />
        </svg>
      ))}
    </div>
  )
}

export default DuckFlock
