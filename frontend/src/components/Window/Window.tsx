import { type ReactNode, useId } from 'react'
import styles from './Window.module.css'

type WindowProps = {
  title: string
  onClose: () => void
  children: ReactNode
}

function Window({ title, onClose, children }: WindowProps) {
  const titleId = useId()

  return (
    <section
      className={styles.window}
      aria-labelledby={titleId}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          onClose()
        }
      }}
    >
      <header className={styles.titleBar}>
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
