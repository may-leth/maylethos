import photo from '../../assets/mayleth.webp'
import { type ChatContent, type Persona, PROFILE_NAME } from '../../content/chat.ts'
import styles from './MayChat.module.css'

type ChatContactsProps = {
  chat: ChatContent
  personaId?: string
  onChoose: (persona: Persona) => void
}

function ChatContacts({ chat, personaId, onChoose }: ChatContactsProps) {
  return (
    <aside className={styles.contacts} aria-label={chat.ui.contacts}>
      <div className={styles.profile}>
        <img className={styles.avatar} src={photo} alt="" width="56" height="56" />
        <div className={styles.profileText}>
          <strong>{PROFILE_NAME}</strong>
          <span className={styles.available}>{chat.ui.available}</span>
          <span className={styles.mood}>{chat.mood}</span>
        </div>
      </div>
      <h3 className={styles.group}>{chat.ui.chooseWho}</h3>
      <ul className={styles.list}>
        {chat.personas.map((persona) => (
          <li key={persona.id}>
            <button
              type="button"
              className={styles.contact}
              aria-pressed={persona.id === personaId}
              onClick={() => onChoose(persona)}
            >
              <span
                className={persona.away ? `${styles.dot} ${styles.away}` : styles.dot}
                aria-hidden="true"
              />
              <strong>{persona.name}</strong>
              <span className={styles.status}>{persona.status}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className={styles.offline}>
        <h3 className={styles.group}>{chat.ui.offline}</h3>
        <p className={styles.offlineContact}>{chat.ui.offlineContact}</p>
      </div>
    </aside>
  )
}

export default ChatContacts
