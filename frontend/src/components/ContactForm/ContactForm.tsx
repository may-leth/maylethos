import { type FormEvent, useState } from 'react'
import { sendContactMessage } from '../../api/contact.ts'
import styles from './ContactForm.module.css'

type State =
  | { status: 'idle' }
  | { status: 'sending' }
  | { status: 'sent' }
  | { status: 'rate-limited'; retryAfterMinutes: number }
  | { status: 'error' }

function ContactForm() {
  const [state, setState] = useState<State>({ status: 'idle' })

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const field = (name: string) => String(form.get(name))
    setState({ status: 'sending' })
    try {
      const result = await sendContactMessage({
        name: field('name'),
        email: field('email'),
        subject: field('subject'),
        message: field('message'),
        website: field('website'),
      })
      setState(
        result.status === 'sent'
          ? { status: 'sent' }
          : { status: 'rate-limited', retryAfterMinutes: Math.ceil(result.retryAfterSeconds / 60) },
      )
    } catch {
      setState({ status: 'error' })
    }
  }

  if (state.status === 'sent') {
    return (
      <p role="status" className={styles.notice}>
        ¡Mensaje enviado! Te responderé lo antes posible.
      </p>
    )
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <p className={styles.recipient}>Para: Mayleth</p>
      <label className={styles.field}>
        Nombre
        <input name="name" required maxLength={100} autoComplete="name" />
      </label>
      <label className={styles.field}>
        Email
        <input name="email" type="email" required maxLength={254} autoComplete="email" />
      </label>
      <label className={styles.field}>
        Asunto (opcional)
        <input name="subject" maxLength={150} />
      </label>
      <label className={styles.field}>
        Mensaje
        <textarea name="message" required minLength={10} maxLength={2000} rows={6} />
      </label>
      <div className={styles.trap} aria-hidden="true">
        <label>
          Deja este campo vacío
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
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
      <button type="submit" className={styles.send} disabled={state.status === 'sending'}>
        {state.status === 'sending' ? 'Enviando…' : 'Enviar'}
      </button>
    </form>
  )
}

export default ContactForm
