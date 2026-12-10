import type { SVGProps } from 'react'

function DuckIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" {...props}>
      <rect x="5" y="2" width="5" height="5" fill="#ffd43b" />
      <rect x="10" y="4" width="3" height="2" fill="#ff8c1a" />
      <rect x="8" y="3" width="1" height="1" fill="#000" />
      <rect x="2" y="7" width="11" height="6" fill="#ffd43b" />
      <rect x="3" y="13" width="9" height="1" fill="#e0a800" />
    </svg>
  )
}

export default DuckIcon
