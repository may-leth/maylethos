import type { ReactNode } from 'react'
import SpeakerIcon from '../Icons/SpeakerIcon.tsx'
import Clock from './Clock.tsx'
import styles from './Taskbar.module.css'

export type TaskbarWindow<Id extends string> = {
  id: Id
  title: string
  icon: ReactNode
  active: boolean
}

type TaskbarProps<Id extends string> = {
  windows: TaskbarWindow<Id>[]
  muted: boolean
  onSelectWindow: (id: Id) => void
  onToggleMute: () => void
}

function Taskbar<Id extends string>({
  windows,
  muted,
  onSelectWindow,
  onToggleMute,
}: TaskbarProps<Id>) {
  return (
    <footer className={styles.taskbar}>
      <div className={styles.windows} role="group" aria-label="Ventanas abiertas">
        {windows.map(({ id, title, icon, active }) => (
          <button
            key={id}
            type="button"
            className={styles.windowButton}
            aria-pressed={active}
            onClick={() => onSelectWindow(id)}
          >
            <span className={styles.windowIcon}>{icon}</span>
            <span className={styles.windowTitle}>{title}</span>
          </button>
        ))}
      </div>
      <div className={styles.tray}>
        <button
          type="button"
          className={styles.mute}
          aria-label={muted ? 'Activar sonido' : 'Silenciar sonido'}
          aria-pressed={muted}
          onClick={onToggleMute}
        >
          <SpeakerIcon muted={muted} />
        </button>
        <Clock />
      </div>
    </footer>
  )
}

export default Taskbar
