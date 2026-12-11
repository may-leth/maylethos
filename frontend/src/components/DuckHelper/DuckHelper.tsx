import { useEffect, useState } from 'react'
import { pickJoke } from '../../content/jokes.ts'
import { readStored, writeStored } from '../../storage/safeStorage.ts'
import DuckIcon from '../Icons/DuckIcon.tsx'
import styles from './DuckHelper.module.css'

type Reply = {
  kind: 'info' | 'joke' | 'goodbye'
  text: string
}

type DuckHelperProps = {
  hideOnSmallScreens: boolean
  onOpenProjects: () => void
  onOpenTerminal: () => void
  onOpenContact: () => void
  onTeach: () => void
  onQuack: () => void
}

const SEEN_KEY = 'maylethos:duck-seen'

function DuckHelper({
  hideOnSmallScreens,
  onOpenProjects,
  onOpenTerminal,
  onOpenContact,
  onTeach,
  onQuack,
}: DuckHelperProps) {
  const [open, setOpen] = useState(() => readStored(SEEN_KEY) === null)
  const [reply, setReply] = useState<Reply | null>(null)

  useEffect(() => {
    writeStored(SEEN_KEY, 'true')
  }, [])

  function inform(text: string, openWindow: () => void) {
    setReply({ kind: 'info', text })
    openWindow()
  }

  function tellJoke() {
    setReply({ kind: 'joke', text: pickJoke() })
  }

  function toggle() {
    onQuack()
    setOpen((current) => !current)
    setReply(null)
  }

  const options = [
    {
      label: 'Ver sus proyectos',
      run: () => inform('Abriendo Proyectos... Pulsa uno y te lo cuento todo.', onOpenProjects),
    },
    {
      label: 'Abrir la terminal',
      run: () =>
        inform(
          'Prueba a escribir: sudo contratar-mayleth. Funciona, te lo prometo.',
          onOpenTerminal,
        ),
    },
    {
      label: 'Escribirle',
      run: () =>
        inform(
          'Abriendo Contacta conmigo. Mayleth contesta rápido, palabra de pato.',
          onOpenContact,
        ),
    },
    { label: 'Cuéntame algo', run: tellJoke },
    {
      label: 'Enséñame una frase',
      run: () =>
        inform('¡Cuac! Escríbela y se la paso a Mayleth. Si le gusta, la aprendo.', onTeach),
    },
    {
      label: 'Ahora no',
      run: () =>
        setReply({
          kind: 'goodbye',
          text: 'Vale, me quedo aquí flotando. Si me necesitas, haz clic en mí.',
        }),
    },
  ]

  return (
    <div
      className={
        hideOnSmallScreens ? `${styles.helper} ${styles.hideOnSmallScreens}` : styles.helper
      }
    >
      {open && (
        <div className={styles.bubble} aria-live="polite">
          <p className={styles.text}>{reply ? reply.text : '¡Cuac! ¿Qué te enseño?'}</p>
          {reply === null && (
            <div className={styles.options}>
              {options.map(({ label, run }) => (
                <button key={label} type="button" className={styles.option} onClick={run}>
                  {label}
                </button>
              ))}
            </div>
          )}
          {reply !== null && reply.kind !== 'goodbye' && (
            <div className={styles.actions}>
              {reply.kind === 'joke' && (
                <button type="button" className={styles.option} onClick={tellJoke}>
                  Otra
                </button>
              )}
              <button type="button" className={styles.option} onClick={() => setReply(null)}>
                ‹ Más opciones
              </button>
            </div>
          )}
        </div>
      )}
      <button
        type="button"
        className={styles.duck}
        aria-label="Patito ayudante"
        aria-expanded={open}
        onClick={toggle}
      >
        <DuckIcon className={styles.icon} />
      </button>
    </div>
  )
}

export default DuckHelper
