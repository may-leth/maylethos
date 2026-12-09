function TerminalIcon() {
  return (
    <svg viewBox="0 0 44 44" aria-hidden="true">
      <rect
        x="3"
        y="6"
        width="38"
        height="32"
        rx="3"
        fill="#0a246a"
        stroke="#fff"
        strokeWidth="1.5"
      />
      <rect x="5" y="12" width="34" height="24" fill="#000" />
      <text x="8" y="26" fill="#c0c0c0" fontFamily="'Lucida Console', monospace" fontSize="9">
        {'C:\\>_'}
      </text>
    </svg>
  )
}

export default TerminalIcon
