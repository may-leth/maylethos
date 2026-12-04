import type { ReactNode } from 'react'
import styles from './DesktopIcon.module.css'

type DesktopIconProps = {
  label: string
  onOpen: () => void
  children: ReactNode
}

function DesktopIcon({ label, onOpen, children }: DesktopIconProps) {
  return (
    <button type="button" className={styles.icon} onClick={onOpen}>
      <span className={styles.picture} aria-hidden="true">
        {children}
      </span>
      <span className={styles.label}>{label}</span>
    </button>
  )
}

export default DesktopIcon
