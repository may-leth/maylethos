import { useEffect, useId, useRef, useState } from 'react'
import { sendBuzz } from '../../api/buzz.ts'
import photo from '../../assets/mayleth.webp'
import {
  CHAT,
  CHAT_EMOTICONS,
  CONTACT_EMAIL,
  CV_FILES,
  type ChatEmoticon,
  type ChatMessage,
  type Persona,
  PROFILE_NAME,
  type QuickReply,
} from '../../content/chat.ts'
import { useTemporaryFlag } from '../../hooks/useTemporaryFlag.ts'
import { useLanguage } from '../../i18n/LanguageContext.ts'
import type { ChatSound } from '../../sound/chat.ts'
import Emoticon from '../Emoticon/Emoticon.tsx'
import DuckIcon from '../Icons/DuckIcon.tsx'
import styles from './MayChat.module.css'

type MayChatProps = {
  onOpenContact: () => void
  onSound?: (sound: ChatSound) => void
  onQuack?: () => void
  onOpenBugsweeper?: () => void
}

const GENERAL = 'general'
const SHAKE_DURATION_MS = 800
const HEARTBEAT_DURATION_MS = 2600
const EMOTICON_SOUNDS: Partial<Record<ChatEmoticon, ChatSound>> = {
  smile: 'pling',
  wink: 'pling',
  heart: 'heartbeat',
  bomb: 'boom',
}

function MayChat({ onOpenContact, onSound, onQuack, onOpenBugsweeper }: MayChatProps) {
  const chat = CHAT[useLanguage().language]
  const titleId = useId()
  const messagesRef = useRef<HTMLOListElement>(null)
  const [personaId, setPersonaId] = useState<string>()
  const [conversations, setConversations] = useState<Record<string, ChatMessage[]>>({
    [GENERAL]: chat.welcome,
  })
  const [buzzNotice, setBuzzNotice] = useState<string>()
  const [shaking, shake] = useTemporaryFlag(SHAKE_DURATION_MS)
  const [beating, beat] = useTemporaryFlag(HEARTBEAT_DURATION_MS)
  const persona = chat.personas.find(({ id }) => id === personaId)
  const answerer = persona?.author ?? 'mayleth'
  const conversationId = personaId ?? GENERAL
  const messages = conversations[conversationId]

  useEffect(() => {
    const list = messagesRef.current!
    list.scrollTop = list.scrollHeight
  }, [messages])

  function add(...newMessages: ChatMessage[]) {
    setConversations((current) => ({
      ...current,
      [conversationId]: [...current[conversationId], ...newMessages],
    }))
  }

  function choose(next: Persona) {
    setPersonaId(next.id)
    if (!conversations[next.id]) {
      setConversations((current) => ({
        ...current,
        [next.id]: [{ author: next.author, ...next.greeting }],
      }))
      onSound?.('message')
    }
  }

  function ask({ question, answer }: QuickReply) {
    add({ author: 'visitor', text: question }, { author: answerer, ...answer() })
    onSound?.('message')
  }

  function sendEmoticon(emoticon: ChatEmoticon) {
    add(
      { author: 'visitor', text: '', emoticon },
      { author: answerer, text: chat.emoticonReplies[emoticon], showsGame: emoticon === 'bomb' },
    )
    const sound = EMOTICON_SOUNDS[emoticon]
    if (sound) {
      onSound?.(sound)
    } else {
      onQuack?.()
    }
    if (emoticon === 'heart') {
      beat()
    }
  }

  async function buzz() {
    shake()
    onSound?.('buzz')
    try {
      setBuzzNotice(chat.buzzNotices[await sendBuzz()])
    } catch {
      setBuzzNotice(chat.buzzNotices.failed)
    }
  }

  return (
    <div className={styles.chat}>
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
          {chat.personas.map((option) => (
            <li key={option.id}>
              <button
                type="button"
                className={styles.contact}
                aria-pressed={option.id === personaId}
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
          <h3 className={styles.group}>{chat.ui.offline}</h3>
          <p className={styles.offlineContact}>{chat.ui.offlineContact}</p>
        </div>
      </aside>
      <section
        className={shaking ? `${styles.conversation} ${styles.shaking}` : styles.conversation}
        aria-labelledby={titleId}
      >
        <h3 id={titleId} className={styles.title}>
          {persona?.title ?? chat.ui.title}
        </h3>
        <div className={styles.toolbar}>
          <button type="button" className={styles.reply} onClick={buzz}>
            {chat.ui.buzz}
          </button>
          {CV_FILES.map(({ label, lang, href }) => (
            <a key={href} className={styles.file} href={href} hrefLang={lang} lang={lang} download>
              {label}
            </a>
          ))}
          <div className={styles.emoticons} role="group" aria-label={chat.ui.emoticons}>
            {CHAT_EMOTICONS.map((emoticon) => (
              <button
                key={emoticon}
                type="button"
                className={styles.emoticon}
                onClick={() => sendEmoticon(emoticon)}
              >
                <Emoticon name={emoticon} />
              </button>
            ))}
          </div>
        </div>
        <ol ref={messagesRef} className={styles.messages} aria-live="polite">
          {messages.map((message, index) => (
            <li key={index} className={styles.message}>
              {message.author === 'mayleth' && (
                <img className={styles.messageAvatar} src={photo} alt="" width="28" height="28" />
              )}
              {message.author === 'duck' && <DuckIcon className={styles.messageAvatar} />}
              <span className={message.author === 'visitor' ? styles.visitor : styles.author}>
                {chat.names[message.author]} {chat.ui.says}
              </span>
              <p className={styles.text}>
                {message.text} {message.emoticon && <Emoticon name={message.emoticon} />}
              </p>
              {message.showsContact && (
                <div className={styles.card}>
                  <p>
                    {chat.ui.writeTo} <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>{' '}
                    {chat.ui.orLeaveMessage}
                  </p>
                  <button type="button" className={styles.reply} onClick={onOpenContact}>
                    {chat.ui.openContact}
                  </button>
                </div>
              )}
              {message.showsGame && (
                <div className={styles.card}>
                  <button type="button" className={styles.reply} onClick={onOpenBugsweeper}>
                    {chat.ui.playBugsweeper}
                  </button>
                </div>
              )}
            </li>
          ))}
        </ol>
        <p role="status" className={styles.notice}>
          {buzzNotice}
        </p>
        <div className={styles.replies} role="group" aria-label={chat.ui.replies}>
          {(persona?.replies ?? chat.generalReplies).map((reply) => (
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
      {beating && (
        <div className={styles.heartbeat} aria-hidden="true">
          <svg viewBox="0 0 20 18">
            <path
              d="M10 17s-9-5.4-9-11.2A4.8 4.8 0 0 1 10 3a4.8 4.8 0 0 1 9 2.8C19 11.6 10 17 10 17z"
              fill="#e8364f"
              stroke="#8a1022"
              strokeWidth="0.6"
            />
            <ellipse cx="6" cy="6" rx="2.4" ry="1.3" fill="#fff" opacity="0.6" />
          </svg>
          <p>{chat.ui.heartbeat}</p>
        </div>
      )}
    </div>
  )
}

export default MayChat
