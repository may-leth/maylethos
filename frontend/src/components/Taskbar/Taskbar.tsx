import SpeakerIcon from '../Icons/SpeakerIcon.tsx'
import Clock from './Clock.tsx'
import styles from './Taskbar.module.css'

type TaskbarProps = {
  muted: boolean
  onToggleMute: () => void
}

function Taskbar({ muted, onToggleMute }: TaskbarProps) {
  return (
    <footer className={styles.taskbar}>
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
