import { type ReactNode, useEffect, useId, useRef, useState } from 'react'
import styles from './Window.module.css'

type WindowProps = {
  title: string
  icon?: ReactNode
  active?: boolean
  onClose: () => void
  children: ReactNode
}

function Window({ title, icon, active = true, onClose, children }: WindowProps) {
  const titleId = useId()
  const windowRef = useRef<HTMLElement>(null)
  const [opener] = useState(() => document.activeElement as HTMLElement)

  useEffect(() => {
    windowRef.current!.focus()
    return () => opener.focus()
  }, [opener])

  return (
    <section
      ref={windowRef}
      className={active ? styles.window : `${styles.window} ${styles.inactive}`}
      aria-labelledby={titleId}
      tabIndex={-1}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          onClose()
        }
      }}
    >
      <header className={styles.titleBar}>
        <button
          type="button"
          className={styles.back}
          aria-label="Volver al escritorio"
          onClick={onClose}
        >
          <svg viewBox="0 0 10 10" aria-hidden="true">
            <path d="M7 1L3 5l4 4" />
          </svg>
        </button>
        {icon && <span className={styles.icon}>{icon}</span>}
        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>
        <button type="button" className={styles.close} aria-label="Cerrar" onClick={onClose}>
          <svg viewBox="0 0 10 10" aria-hidden="true">
            <path d="M1 1l8 8M9 1L1 9" />
          </svg>
        </button>
      </header>
      <div className={styles.body}>{children}</div>
    </section>
  )
}

export default Window
