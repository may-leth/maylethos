import { useEffect, useState } from 'react'
import { pickJoke } from '../../content/jokes.ts'
import { useLanguage } from '../../i18n/LanguageContext.ts'
import { useTexts } from '../../i18n/useTexts.ts'
import { readStored, writeStored } from '../../storage/safeStorage.ts'
import DuckIcon from '../Icons/DuckIcon.tsx'
import styles from './DuckHelper.module.css'

type Reply = {
  kind: 'info' | 'joke' | 'goodbye'
  text: string
}

type DuckHelperProps = {
  hideOnSmallScreens: boolean
  onOpenProjects: () => void
  onOpenTerminal: () => void
  onOpenContact: () => void
  onTeach: () => void
  onQuack: () => void
}

const SEEN_KEY = 'maylethos:duck-seen'

function DuckHelper({
  hideOnSmallScreens,
  onOpenProjects,
  onOpenTerminal,
  onOpenContact,
  onTeach,
  onQuack,
}: DuckHelperProps) {
  const texts = useTexts()
  const { language } = useLanguage()
  const [open, setOpen] = useState(() => readStored(SEEN_KEY) === null)
  const [reply, setReply] = useState<Reply | null>(null)

  useEffect(() => {
    writeStored(SEEN_KEY, 'true')
  }, [])

  function inform(text: string, openWindow: () => void) {
    setReply({ kind: 'info', text })
    openWindow()
  }

  function tellJoke() {
    setReply({ kind: 'joke', text: pickJoke(language) })
  }

  function toggle() {
    onQuack()
    setOpen((current) => !current)
    setReply(null)
  }

  const options = [
    {
      label: texts.duck.projects,
      run: () => inform(texts.duck.projectsReply, onOpenProjects),
    },
    {
      label: texts.duck.terminal,
      run: () => inform(texts.duck.terminalReply, onOpenTerminal),
    },
    {
      label: texts.duck.contact,
      run: () => inform(texts.duck.contactReply, onOpenContact),
    },
    { label: texts.duck.joke, run: tellJoke },
    {
      label: texts.duck.teach,
      run: () => inform(texts.duck.teachReply, onTeach),
    },
    {
      label: texts.duck.later,
      run: () => setReply({ kind: 'goodbye', text: texts.duck.laterReply }),
    },
  ]

  return (
    <div
      className={
        hideOnSmallScreens ? `${styles.helper} ${styles.hideOnSmallScreens}` : styles.helper
      }
    >
      {open && (
        <div className={styles.bubble} aria-live="polite">
          <p className={styles.text}>{reply ? reply.text : texts.duck.hello}</p>
          {reply === null && (
            <div className={styles.options}>
              {options.map(({ label, run }) => (
                <button key={label} type="button" className={styles.option} onClick={run}>
                  {label}
                </button>
              ))}
            </div>
          )}
          {reply !== null && reply.kind !== 'goodbye' && (
            <div className={styles.actions}>
              {reply.kind === 'joke' && (
                <button type="button" className={styles.option} onClick={tellJoke}>
                  {texts.duck.anotherJoke}
                </button>
              )}
              <button type="button" className={styles.option} onClick={() => setReply(null)}>
                {texts.duck.moreOptions}
              </button>
            </div>
          )}
        </div>
      )}
      <button
        type="button"
        className={styles.duck}
        aria-label={texts.duck.name}
        aria-expanded={open}
        onClick={toggle}
      >
        <DuckIcon className={styles.icon} />
      </button>
    </div>
  )
}

export default DuckHelper
