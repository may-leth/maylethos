import { useState } from 'react'
import ContactForm from '../ContactForm/ContactForm.tsx'
import Emoticon from '../Emoticon/Emoticon.tsx'
import EnvelopeIcon from '../Icons/EnvelopeIcon.tsx'
import WelcomeMessage from './WelcomeMessage.tsx'
import styles from './Mailbox.module.css'

type View = 'inbox' | 'reading' | 'compose'

function Mailbox() {
  const [view, setView] = useState<View>('inbox')
  const [welcomeRead, setWelcomeRead] = useState(false)

  function readWelcome() {
    setWelcomeRead(true)
    setView('reading')
  }

  return (
    <div className={styles.mailbox}>
      <div className={styles.toolbar} role="group" aria-label="Acciones">
        <button type="button" className={styles.action} onClick={() => setView('compose')}>
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M3 15l2-5 9-9 3 3-9 9z" fill="#ffd75e" stroke="#9a6a00" />
            <path d="M3 15l5-2" stroke="#9a6a00" />
          </svg>
          Redactar
        </button>
        <button type="button" className={styles.action} onClick={() => setView('inbox')}>
          Bandeja de entrada
        </button>
      </div>
      <div className={styles.panes}>
        <nav className={styles.folders} aria-label="Carpetas">
          <button
            type="button"
            className={styles.folder}
            aria-current={view !== 'compose'}
            onClick={() => setView('inbox')}
          >
            {welcomeRead ? 'Bandeja de entrada' : 'Bandeja de entrada (1)'}
          </button>
        </nav>
        <div className={styles.content}>
          {view === 'inbox' && (
            <button
              type="button"
              className={welcomeRead ? styles.row : `${styles.row} ${styles.unread}`}
              onClick={readWelcome}
            >
              <span className={styles.envelope}>
                <EnvelopeIcon />
              </span>
              <span className={styles.sender}>Mayleth</span>
              <span className={styles.subject}>
                Tienes 1 mensaje nuevo <Emoticon name="mailbox" />
              </span>
              <span className={styles.date}>hoy</span>
            </button>
          )}
          {view === 'reading' && <WelcomeMessage />}
          {view === 'compose' && <ContactForm onDiscard={() => setView('inbox')} />}
        </div>
      </div>
    </div>
  )
}

export default Mailbox
