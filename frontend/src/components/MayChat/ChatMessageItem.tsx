import photo from '../../assets/mayleth.webp'
import { type ChatContent, type ChatMessage, CONTACT_EMAIL } from '../../content/chat.ts'
import Emoticon from '../Emoticon/Emoticon.tsx'
import DuckIcon from '../Icons/DuckIcon.tsx'
import styles from './MayChat.module.css'

type ChatMessageItemProps = {
  message: ChatMessage
  chat: ChatContent
  onOpenContact: () => void
  onOpenBugsweeper?: () => void
}

function ChatMessageItem({ message, chat, onOpenContact, onOpenBugsweeper }: ChatMessageItemProps) {
  return (
    <li className={styles.message}>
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
  )
}

export default ChatMessageItem
