import type { SentMessage } from '../ContactForm/ContactForm.tsx'
import styles from './Message.module.css'

type SentMessageViewProps = {
  message: SentMessage
}

function SentMessageView({ message }: SentMessageViewProps) {
  return (
    <article className={styles.message}>
      <header className={styles.header}>
        <p>
          <strong>De:</strong> {message.name} &lt;{message.email}&gt;
        </p>
        <p>
          <strong>Para:</strong> Mayleth
        </p>
        <h3 className={styles.subject}>
          <strong>Asunto:</strong> {message.subject}
        </h3>
      </header>
      <p className={styles.body}>{message.message}</p>
    </article>
  )
}

export default SentMessageView
