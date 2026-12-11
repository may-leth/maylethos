import { useEffect, useId, useRef, useState } from 'react'
import photo from '../../assets/mayleth.webp'
import {
  CONTACT_EMAIL,
  type ChatMessage,
  GENERAL_REPLIES,
  PERSONAS,
  PROFILE,
  type Persona,
  type QuickReply,
  WELCOME,
} from '../../content/chat.ts'
import Emoticon from '../Emoticon/Emoticon.tsx'
import styles from './MayChat.module.css'

type MayChatProps = {
  onOpenContact: () => void
}

function MayChat({ onOpenContact }: MayChatProps) {
  const titleId = useId()
  const messagesRef = useRef<HTMLOListElement>(null)
  const [persona, setPersona] = useState<Persona>()
  const [messages, setMessages] = useState<ChatMessage[]>(WELCOME)

  useEffect(() => {
    const list = messagesRef.current!
    list.scrollTop = list.scrollHeight
  }, [messages])

  function choose(next: Persona) {
    if (next !== persona) {
      setPersona(next)
      setMessages((current) => [...current, { author: next.author, ...next.greeting }])
    }
  }

  function ask({ question, answer }: QuickReply) {
    setMessages((current) => [
      ...current,
      { author: 'Tú', text: question },
      { author: persona?.author ?? 'Mayleth', ...answer() },
    ])
  }

  return (
    <div className={styles.chat}>
      <aside className={styles.contacts} aria-label="Contactos">
        <div className={styles.profile}>
          <img className={styles.avatar} src={photo} alt="" width="56" height="56" />
          <div className={styles.profileText}>
            <strong>{PROFILE.name}</strong>
            <span className={styles.available}>Disponible</span>
            <span className={styles.mood}>{PROFILE.mood}</span>
          </div>
        </div>
        <h3 className={styles.group}>En línea ({PERSONAS.length})</h3>
        <ul className={styles.list}>
          {PERSONAS.map((option) => (
            <li key={option.id}>
              <button
                type="button"
                className={styles.contact}
                aria-pressed={option === persona}
                onClick={() => choose(option)}
              >
                <span
                  className={option.away ? `${styles.dot} ${styles.away}` : styles.dot}
                  aria-hidden="true"
                />
                <strong>{option.name}</strong>
                <span className={styles.status}>{option.status}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className={styles.offline}>
          <h3 className={styles.group}>Desconectados (1)</h3>
          <p className={styles.offlineContact}>Bugs en producción</p>
        </div>
      </aside>
      <section className={styles.conversation} aria-labelledby={titleId}>
        <h3 id={titleId} className={styles.title}>
          {persona?.title ?? 'Conversación con Mayleth'}
        </h3>
        <ol ref={messagesRef} className={styles.messages} aria-live="polite">
          {messages.map((message, index) => (
            <li key={index} className={styles.message}>
              <span className={message.author === 'Tú' ? styles.visitor : styles.author}>
                {message.author} dice:
              </span>
              <p className={styles.text}>
                {message.text} {message.emoticon && <Emoticon name={message.emoticon} />}
              </p>
              {message.showsContact && (
                <div className={styles.card}>
                  <p>
                    Escríbeme a <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> o déjame un
                    mensaje:
                  </p>
                  <button type="button" className={styles.reply} onClick={onOpenContact}>
                    Abrir Contacta conmigo
                  </button>
                </div>
              )}
            </li>
          ))}
        </ol>
        <div className={styles.replies} role="group" aria-label="Respuestas rápidas">
          {(persona?.replies ?? GENERAL_REPLIES).map((reply) => (
            <button
              key={reply.label}
              type="button"
              className={styles.reply}
              onClick={() => ask(reply)}
            >
              {reply.label}
            </button>
          ))}
        </div>
      </section>
    </div>
  )
}

export default MayChat
