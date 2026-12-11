import type { ReactNode } from 'react'
import styles from './Emoticon.module.css'

export type EmoticonName = 'mailbox' | 'smile' | 'wink' | 'heart' | 'duck' | 'bomb'

const EMOTICONS: Record<EmoticonName, { label: string; shape: ReactNode }> = {
  mailbox: {
    label: 'buzón',
    shape: (
      <>
        <rect x="9" y="12" width="2" height="7" fill="#8b5a2b" />
        <path d="M2 12V8a4 4 0 0 1 4-4h9a3 3 0 0 1 3 3v5z" fill="#2f6fd6" />
        <rect x="14" y="1" width="1.2" height="6" fill="#d3401f" />
        <rect x="15" y="1" width="3" height="2" fill="#d3401f" />
      </>
    ),
  },
  smile: {
    label: 'sonrisa',
    shape: (
      <>
        <circle cx="10" cy="10" r="9" fill="#ffd83b" stroke="#c79a00" />
        <circle cx="7" cy="8" r="1.2" fill="#3b2a00" />
        <circle cx="13" cy="8" r="1.2" fill="#3b2a00" />
        <path
          d="M6 12q4 4 8 0"
          fill="none"
          stroke="#3b2a00"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </>
    ),
  },
  wink: {
    label: 'guiño',
    shape: (
      <>
        <circle cx="10" cy="10" r="9" fill="#ffd83b" stroke="#c79a00" />
        <path d="M5.5 8h3" stroke="#3b2a00" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="13" cy="8" r="1.2" fill="#3b2a00" />
        <path
          d="M6 12q4 4 8 0"
          fill="none"
          stroke="#3b2a00"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </>
    ),
  },
  heart: {
    label: 'corazón',
    shape: (
      <path
        d="M10 17s-7-4.3-7-9a3.8 3.8 0 0 1 7-2 3.8 3.8 0 0 1 7 2c0 4.7-7 9-7 9z"
        fill="#e8364f"
        stroke="#8a1022"
      />
    ),
  },
  duck: {
    label: 'pato',
    shape: (
      <>
        <ellipse cx="11" cy="14" rx="7" ry="4.5" fill="#ffd83b" />
        <circle cx="7" cy="8" r="4" fill="#ffd83b" />
        <path d="M3 8l-2.5 1 2.5 1z" fill="#f28c28" />
        <circle cx="6" cy="7" r="0.9" fill="#222" />
        <path d="M11 13q4-1 6 2" fill="none" stroke="#e0b400" strokeWidth="1.2" />
      </>
    ),
  },
  bomb: {
    label: 'bomba',
    shape: (
      <>
        <circle cx="9" cy="12" r="7" fill="#2b2b2b" stroke="#000" />
        <ellipse cx="6.5" cy="9.5" rx="2" ry="1.2" fill="#fff" opacity="0.5" />
        <path d="M14 4q2-3 4-1" fill="none" stroke="#8a6a3a" strokeWidth="1.3" />
        <circle cx="18" cy="3" r="1.6" fill="#ff8c1a" />
      </>
    ),
  },
}

type EmoticonProps = {
  name: EmoticonName
}

function Emoticon({ name }: EmoticonProps) {
  const { label, shape } = EMOTICONS[name]

  return (
    <svg className={styles.emoticon} viewBox="0 0 20 20" role="img" aria-label={label}>
      {shape}
    </svg>
  )
}

export default Emoticon
