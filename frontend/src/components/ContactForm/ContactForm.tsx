import { type FormEvent, useId, useState } from 'react'
import { sendContactMessage } from '../../api/contact.ts'
import { useTexts } from '../../i18n/useTexts.ts'
import a11y from '../../styles/a11y.module.css'
import styles from './ContactForm.module.css'

type State =
  | { status: 'idle' }
  | { status: 'sending' }
  | { status: 'rate-limited'; retryAfterMinutes: number }
  | { status: 'error' }

export type SentMessage = {
  name: string
  email: string
  subject: string
  message: string
}

type ContactFormProps = {
  defaultSubject?: string
  onSent: (message: SentMessage) => void
  onDiscard: () => void
}

function ContactForm({ defaultSubject, onSent, onDiscard }: ContactFormProps) {
  const [state, setState] = useState<State>({ status: 'idle' })
  const id = useId()
  const texts = useTexts()

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const field = (name: string) => String(form.get(name))
    setState({ status: 'sending' })
    try {
      const message = {
        name: field('name'),
        email: field('email'),
        subject: field('subject'),
        message: field('message'),
      }
      const result = await sendContactMessage({ ...message, website: field('website') })
      if (result.status === 'sent') {
        onSent(message)
      } else {
        setState({
          status: 'rate-limited',
          retryAfterMinutes: Math.ceil(result.retryAfterSeconds / 60),
        })
      }
    } catch {
      setState({ status: 'error' })
    }
  }

  return (
    <form className={styles.form} aria-label={texts.contactForm.label} onSubmit={handleSubmit}>
      <div className={styles.fields}>
        <span>{texts.mailbox.to}</span>
        <span className={styles.recipient}>Mayleth</span>
        <label htmlFor={`${id}-name`}>{texts.contactForm.name}</label>
        <input
          id={`${id}-name`}
          className={styles.input}
          name="name"
          required
          maxLength={100}
          autoComplete="name"
        />
        <label htmlFor={`${id}-email`}>
          {texts.mailbox.from}
          <span className={a11y.visuallyHidden}> {texts.contactForm.yourEmail}</span>
        </label>
        <input
          id={`${id}-email`}
          className={styles.input}
          name="email"
          type="email"
          required
          maxLength={254}
          autoComplete="email"
          placeholder={texts.contactForm.yourEmail}
        />
        <label htmlFor={`${id}-subject`}>{texts.mailbox.subject}</label>
        <input
          id={`${id}-subject`}
          className={styles.input}
          name="subject"
          maxLength={150}
          defaultValue={defaultSubject}
        />
      </div>
      <label htmlFor={`${id}-message`} className={a11y.visuallyHidden}>
        {texts.contactForm.message}
      </label>
      <textarea
        id={`${id}-message`}
        className={styles.input}
        name="message"
        required
        minLength={10}
        maxLength={2000}
        rows={9}
      />
      <div className={styles.trap} aria-hidden="true">
        <label>
          {texts.contactForm.trap}
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <p className={styles.privacy}>{texts.contactForm.privacy}</p>
      {state.status === 'rate-limited' && (
        <p role="alert" className={styles.problem}>
          {texts.contactForm.rateLimited(state.retryAfterMinutes)}
        </p>
      )}
      {state.status === 'error' && (
        <p role="alert" className={styles.problem}>
          {texts.contactForm.error}
        </p>
      )}
      <div className={styles.actions}>
        <button
          type="submit"
          className={`${styles.button} ${styles.primary}`}
          disabled={state.status === 'sending'}
        >
          {state.status === 'sending' ? texts.contactForm.sending : texts.contactForm.send}
        </button>
        <button type="button" className={styles.button} onClick={onDiscard}>
          {texts.contactForm.discard}
        </button>
      </div>
    </form>
  )
}

export default ContactForm
