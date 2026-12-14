import type { ReactNode } from 'react'
import { useLanguage } from '../../i18n/LanguageContext.ts'
import { useTexts } from '../../i18n/useTexts.ts'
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
  const { language, toggleLanguage } = useLanguage()
  const texts = useTexts()

  return (
    <footer className={styles.taskbar}>
      <div className={styles.windows} role="group" aria-label={texts.taskbar.openWindows}>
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
          aria-label={muted ? texts.taskbar.unmute : texts.taskbar.mute}
          aria-pressed={muted}
          onClick={onToggleMute}
        >
          <SpeakerIcon muted={muted} />
        </button>
        <button
          type="button"
          className={styles.language}
          aria-label={texts.taskbar.language}
          onClick={toggleLanguage}
        >
          {language.toUpperCase()}
        </button>
        <Clock />
      </div>
    </footer>
  )
}

export default Taskbar
