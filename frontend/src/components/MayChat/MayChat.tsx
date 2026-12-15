import { useEffect, useId, useRef, useState } from 'react'
import { sendBuzz } from '../../api/buzz.ts'
import {
  CHAT,
  CHAT_EMOTICONS,
  CV_FILES,
  type ChatEmoticon,
  type ChatMessage,
  type Persona,
  type QuickReply,
} from '../../content/chat.ts'
import { useTemporaryFlag } from '../../hooks/useTemporaryFlag.ts'
import { useLanguage } from '../../i18n/LanguageContext.ts'
import type { ChatSound } from '../../sound/chat.ts'
import Emoticon from '../Emoticon/Emoticon.tsx'
import ChatContacts from './ChatContacts.tsx'
import ChatMessageItem from './ChatMessageItem.tsx'
import Heartbeat from './Heartbeat.tsx'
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
      <ChatContacts chat={chat} personaId={personaId} onChoose={choose} />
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
            <ChatMessageItem
              key={index}
              message={message}
              chat={chat}
              onOpenContact={onOpenContact}
              onOpenBugsweeper={onOpenBugsweeper}
            />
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
      {beating && <Heartbeat text={chat.ui.heartbeat} />}
    </div>
  )
}

export default MayChat
