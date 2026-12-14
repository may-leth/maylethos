import { type CSSProperties, type ReactNode, useEffect, useId, useRef, useState } from 'react'
import { useDragOffset } from '../../hooks/useDragOffset.ts'
import { useTexts } from '../../i18n/useTexts.ts'
import styles from './Window.module.css'

type WindowProps = {
  title: string
  icon?: ReactNode
  active?: boolean
  onMinimize?: () => void
  onClose: () => void
  children: ReactNode
}

function Window({ title, icon, active = true, onMinimize, onClose, children }: WindowProps) {
  const titleId = useId()
  const texts = useTexts()
  const windowRef = useRef<HTMLElement>(null)
  const [opener] = useState(() => document.activeElement as HTMLElement)
  const { offset, dragHandlers } = useDragOffset()

  useEffect(() => () => opener.focus(), [opener])

  useEffect(() => {
    const window = windowRef.current!
    if (active && !window.contains(document.activeElement)) {
      window.focus()
    }
  }, [active])

  return (
    <section
      ref={windowRef}
      className={active ? styles.window : `${styles.window} ${styles.inactive}`}
      style={{ '--drag-x': `${offset.x}px`, '--drag-y': `${offset.y}px` } as CSSProperties}
      aria-labelledby={titleId}
      tabIndex={-1}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          onClose()
        }
      }}
    >
      <header className={styles.titleBar} {...dragHandlers}>
        <button
          type="button"
          className={styles.back}
          aria-label={texts.window.back}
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
        {onMinimize && (
          <button
            type="button"
            className={styles.minimize}
            aria-label={texts.window.minimize}
            onClick={onMinimize}
          >
            <svg viewBox="0 0 10 10" aria-hidden="true">
              <path d="M1 8h6" />
            </svg>
          </button>
        )}
        <button
          type="button"
          className={styles.close}
          aria-label={texts.window.close}
          onClick={onClose}
        >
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
