import Emoticon from '../Emoticon/Emoticon.tsx'
import styles from './WelcomeMessage.module.css'

function WelcomeMessage() {
  return (
    <article className={styles.message}>
      <header className={styles.header}>
        <p>
          <strong>De:</strong> Mayleth
        </p>
        <h3 className={styles.subject}>
          <strong>Asunto:</strong> Tienes 1 mensaje nuevo <Emoticon name="mailbox" />
        </h3>
      </header>
      <p>¡Hola! Soy Mayleth, desarrolladora backend Java.</p>
      <p>
        Este portfolio nació inspirado en otros que imitaban Windows 98, pero sobre todo es un
        homenaje a Windows XP: con él, de pequeña, descubrí mi amor por los ordenadores. Y no es
        solo fachada: todo el escritorio funciona gracias a una API que he construido yo misma.
      </p>
      <p>
        Busco un puesto como desarrolladora de software Java o desarrolladora backend. Si tienes una
        oferta, una pregunta o simplemente quieres comentarme o sugerirme algo del portfolio, pulsa{' '}
        <strong>Redactar</strong>: el mensaje me llega directamente al correo. Prometo responder
        antes de que termine la pantalla de arranque <Emoticon name="smile" />
      </p>
      <p>¡Muchísimas gracias por visitar MaylethOS XP!</p>
      <p>
        Mayleth <Emoticon name="duck" />
      </p>
    </article>
  )
}

export default WelcomeMessage
