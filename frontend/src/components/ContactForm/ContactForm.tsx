import { type FormEvent, useId, useState } from 'react'
import { sendContactMessage } from '../../api/contact.ts'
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
    <form className={styles.form} aria-label="Nuevo mensaje para Mayleth" onSubmit={handleSubmit}>
      <div className={styles.fields}>
        <span>Para:</span>
        <span className={styles.recipient}>Mayleth</span>
        <label htmlFor={`${id}-name`}>Tu nombre:</label>
        <input
          id={`${id}-name`}
          className={styles.input}
          name="name"
          required
          maxLength={100}
          autoComplete="name"
        />
        <label htmlFor={`${id}-email`}>
          De:<span className={a11y.visuallyHidden}> tu email</span>
        </label>
        <input
          id={`${id}-email`}
          className={styles.input}
          name="email"
          type="email"
          required
          maxLength={254}
          autoComplete="email"
          placeholder="tu email"
        />
        <label htmlFor={`${id}-subject`}>Asunto:</label>
        <input
          id={`${id}-subject`}
          className={styles.input}
          name="subject"
          maxLength={150}
          defaultValue={defaultSubject}
        />
      </div>
      <label htmlFor={`${id}-message`} className={a11y.visuallyHidden}>
        Mensaje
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
          Deja este campo vacío
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <p className={styles.privacy}>
        Solo uso tus datos para responderte y los borro a los 30 días.
      </p>
      {state.status === 'rate-limited' && (
        <p role="alert" className={styles.problem}>
          Has enviado varios mensajes seguidos. Podrás volver a escribir en{' '}
          {state.retryAfterMinutes} {state.retryAfterMinutes === 1 ? 'minuto' : 'minutos'}.
        </p>
      )}
      {state.status === 'error' && (
        <p role="alert" className={styles.problem}>
          No se ha podido enviar el mensaje. Inténtalo de nuevo en un rato.
        </p>
      )}
      <div className={styles.actions}>
        <button
          type="submit"
          className={`${styles.button} ${styles.primary}`}
          disabled={state.status === 'sending'}
        >
          {state.status === 'sending' ? 'Enviando…' : 'Enviar'}
        </button>
        <button type="button" className={styles.button} onClick={onDiscard}>
          Descartar
        </button>
      </div>
    </form>
  )
}

export default ContactForm
