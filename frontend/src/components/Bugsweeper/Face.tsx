import type { Status } from '../../games/bugsweeper.ts'

type FaceProps = {
  status: Status
}

function Face({ status }: FaceProps) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="10" r="9" fill="#ffd43b" stroke="#000" />
      {status === 'won' && (
        <path
          d="M3.5 7.5h13M4.5 7.5h4.5q0 3-2.25 3t-2.25-3zM11 7.5h4.5q0 3-2.25 3T11 7.5z"
          stroke="#000"
        />
      )}
      {status === 'lost' && (
        <path
          d="M5.5 6.5l3 3M8.5 6.5l-3 3M11.5 6.5l3 3M14.5 6.5l-3 3"
          stroke="#000"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      )}
      {(status === 'ready' || status === 'playing') && (
        <>
          <circle cx="7" cy="8" r="1.3" />
          <circle cx="13" cy="8" r="1.3" />
        </>
      )}
      {status === 'lost' ? (
        <circle cx="10" cy="14" r="2" fill="none" stroke="#000" strokeWidth="1.4" />
      ) : (
        <path
          d="M5.5 11.5q4.5 4.5 9 0"
          fill="none"
          stroke="#000"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      )}
    </svg>
  )
}

export default Face
