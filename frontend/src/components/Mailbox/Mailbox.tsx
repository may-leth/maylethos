import { useState } from 'react'
import ContactForm, { type SentMessage } from '../ContactForm/ContactForm.tsx'
import Emoticon from '../Emoticon/Emoticon.tsx'
import EnvelopeIcon from '../Icons/EnvelopeIcon.tsx'
import SentMessageView from './SentMessageView.tsx'
import WelcomeMessage from './WelcomeMessage.tsx'
import styles from './Mailbox.module.css'

type View = 'inbox' | 'reading' | 'compose' | 'sent' | SentMessage

type MailboxProps = {
  draftSubject?: string
}

function Mailbox({ draftSubject }: MailboxProps) {
  const [view, setView] = useState<View>(draftSubject === undefined ? 'inbox' : 'compose')
  const [welcomeRead, setWelcomeRead] = useState(false)
  const [sentMessages, setSentMessages] = useState<SentMessage[]>([])
  const [justSent, setJustSent] = useState(false)

  function open(nextView: View) {
    setJustSent(false)
    setView(nextView)
  }

  function handleSent(message: SentMessage) {
    setSentMessages((messages) => [
      { ...message, subject: message.subject.trim() || '(sin asunto)' },
      ...messages,
    ])
    setJustSent(true)
    setView('sent')
  }

  function readWelcome() {
    setWelcomeRead(true)
    setView('reading')
  }

  return (
    <div className={styles.mailbox}>
      <div className={styles.toolbar} role="group" aria-label="Acciones">
        <button type="button" className={styles.action} onClick={() => open('compose')}>
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M3 15l2-5 9-9 3 3-9 9z" fill="#ffd75e" stroke="#9a6a00" />
            <path d="M3 15l5-2" stroke="#9a6a00" />
          </svg>
          Redactar
        </button>
        <button type="button" className={styles.action} onClick={() => open('inbox')}>
          Bandeja de entrada
        </button>
        <button type="button" className={styles.action} onClick={() => open('sent')}>
          Enviados
        </button>
      </div>
      <div className={styles.panes}>
        <nav className={styles.folders} aria-label="Carpetas">
          <button
            type="button"
            className={styles.folder}
            aria-current={view === 'inbox' || view === 'reading'}
            onClick={() => open('inbox')}
          >
            {welcomeRead ? 'Bandeja de entrada' : 'Bandeja de entrada (1)'}
          </button>
          <button
            type="button"
            className={styles.folder}
            aria-current={view === 'sent' || typeof view === 'object'}
            onClick={() => open('sent')}
          >
            Enviados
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
          {typeof view === 'object' && <SentMessageView message={view} />}
          {view === 'compose' && (
            <ContactForm
              defaultSubject={draftSubject}
              onSent={handleSent}
              onDiscard={() => open('inbox')}
            />
          )}
          {view === 'sent' && justSent && (
            <p role="status" className={styles.notice}>
              Mensaje enviado. Ya viaja por mi backend hasta mi correo.
            </p>
          )}
          {view === 'sent' &&
            (sentMessages.length === 0 ? (
              <p className={styles.empty}>Aún no has enviado ningún mensaje.</p>
            ) : (
              <ul className={styles.sentList}>
                {sentMessages.map((message, index) => (
                  <li key={sentMessages.length - index}>
                    <button type="button" className={styles.sentItem} onClick={() => open(message)}>
                      <span className={styles.sender}>Para: Mayleth</span>
                      <span className={styles.subject}>{message.subject}</span>
                      <span className={styles.delivered}>Enviado</span>
                    </button>
                  </li>
                ))}
              </ul>
            ))}
        </div>
      </div>
    </div>
  )
}

export default Mailbox
