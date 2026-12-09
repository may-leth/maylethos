type SpeakerIconProps = {
  muted: boolean
}

function SpeakerIcon({ muted }: SpeakerIconProps) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M3 7h3l5-4v14l-5-4H3z" fill="#fff" />
      {muted ? (
        <path d="M14 7l5 6M19 7l-5 6" stroke="#ff9a8a" strokeWidth="1.8" strokeLinecap="round" />
      ) : (
        <path
          d="M14 6q3 4 0 8M16 4q5 6 0 12"
          fill="none"
          stroke="#fff"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      )}
    </svg>
  )
}

export default SpeakerIcon
