import { useTexts } from '../../i18n/useTexts.ts'
import Emoticon from '../Emoticon/Emoticon.tsx'
import styles from './Message.module.css'

function WelcomeMessage() {
  const texts = useTexts()

  return (
    <article className={styles.message}>
      <header className={styles.header}>
        <p>
          <strong>{texts.mailbox.from}</strong> Mayleth
        </p>
        <h3 className={styles.subject}>
          <strong>{texts.mailbox.subject}</strong> {texts.mailbox.newMessage}{' '}
          <Emoticon name="mailbox" />
        </h3>
      </header>
      <p>{texts.welcome.greeting}</p>
      <p>{texts.welcome.story}</p>
      <p>
        {texts.welcome.lookingFor} <strong>{texts.mailbox.compose}</strong>
        {texts.welcome.lookingForEnd} <Emoticon name="smile" />
      </p>
      <p>{texts.welcome.thanks}</p>
      <p>
        Mayleth <Emoticon name="duck" />
      </p>
    </article>
  )
}

export default WelcomeMessage
