import { useTexts } from '../../i18n/useTexts.ts'
import type { SentMessage } from '../ContactForm/ContactForm.tsx'
import styles from './Message.module.css'

type SentMessageViewProps = {
  message: SentMessage
}

function SentMessageView({ message }: SentMessageViewProps) {
  const texts = useTexts()

  return (
    <article className={styles.message}>
      <header className={styles.header}>
        <p>
          <strong>{texts.mailbox.from}</strong> {message.name} &lt;{message.email}&gt;
        </p>
        <p>
          <strong>{texts.mailbox.to}</strong> Mayleth
        </p>
        <h3 className={styles.subject}>
          <strong>{texts.mailbox.subject}</strong> {message.subject}
        </h3>
      </header>
      <p className={styles.body}>{message.message}</p>
    </article>
  )
}

export default SentMessageView
