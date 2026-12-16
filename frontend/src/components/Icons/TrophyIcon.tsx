type TrophyIconProps = {
  label?: string
}

function TrophyIcon({ label }: TrophyIconProps) {
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true }
  return (
    <svg viewBox="0 0 20 20" {...a11y}>
      <path d="M5 3h10v4a5 5 0 0 1-10 0z" fill="#ffd43b" stroke="#8a6500" strokeWidth="1.2" />
      <path
        d="M5 5H2.5a2.5 2.5 0 0 0 3 3M15 5h2.5a2.5 2.5 0 0 1-3 3"
        fill="none"
        stroke="#8a6500"
        strokeWidth="1.2"
      />
      <path d="M10 12v3M6.5 17.5h7v-2h-7z" fill="#ffd43b" stroke="#8a6500" strokeWidth="1.2" />
    </svg>
  )
}

export default TrophyIcon
