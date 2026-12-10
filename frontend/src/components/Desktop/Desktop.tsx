import { useState } from 'react'
import { useMutePreference } from '../../hooks/useMutePreference.ts'
import { useTemporaryFlag } from '../../hooks/useTemporaryFlag.ts'
import { playQuack } from '../../sound/quack.ts'
import a11y from '../../styles/a11y.module.css'
import DuckFlock from '../DuckFlock/DuckFlock.tsx'
import DuckHelper from '../DuckHelper/DuckHelper.tsx'
import EnvelopeIcon from '../Icons/EnvelopeIcon.tsx'
import FolderIcon from '../Icons/FolderIcon.tsx'
import TerminalIcon from '../Icons/TerminalIcon.tsx'
import Mailbox from '../Mailbox/Mailbox.tsx'
import ProjectExplorer from '../ProjectExplorer/ProjectExplorer.tsx'
import Taskbar from '../Taskbar/Taskbar.tsx'
import Terminal from '../Terminal/Terminal.tsx'
import Window from '../Window/Window.tsx'
import DesktopIcon from './DesktopIcon.tsx'
import styles from './Desktop.module.css'

type OpenWindow = 'projects' | 'contact' | 'terminal' | null

const QUACK_DURATION_MS = 3200
const DUCK_PHRASE_SUBJECT = 'Frase para el pato'

function Desktop() {
  const [openWindow, setOpenWindow] = useState<OpenWindow>(null)
  const closeWindow = () => setOpenWindow(null)
  const [quacking, quack] = useTemporaryFlag(QUACK_DURATION_MS)
  const [muted, toggleMute] = useMutePreference()
  const [contactSubject, setContactSubject] = useState<string>()
  const [projectSlug, setProjectSlug] = useState<string>()

  function openContact(subject?: string) {
    setContactSubject(subject)
    setOpenWindow('contact')
  }

  function openProjects(slug?: string) {
    setProjectSlug(slug)
    setOpenWindow('projects')
  }

  function quackOutLoud() {
    if (!muted) {
      playQuack()
    }
  }

  function handleQuack() {
    quackOutLoud()
    quack()
  }

  return (
    <div className={styles.desktop}>
      <main className={styles.workspace}>
        <h1 className={a11y.visuallyHidden}>MaylethOS XP</h1>
        <div className={styles.icons}>
          <DesktopIcon label="Proyectos" onOpen={() => openProjects()}>
            <FolderIcon />
          </DesktopIcon>
          <DesktopIcon label="Contacta conmigo" onOpen={() => openContact()}>
            <EnvelopeIcon />
          </DesktopIcon>
          <DesktopIcon label="Símbolo del sistema" onOpen={() => setOpenWindow('terminal')}>
            <TerminalIcon />
          </DesktopIcon>
        </div>
        <DuckHelper
          onOpenProjects={() => openProjects()}
          onOpenTerminal={() => setOpenWindow('terminal')}
          onOpenContact={() => openContact()}
          onTeach={() => openContact(DUCK_PHRASE_SUBJECT)}
          onQuack={quackOutLoud}
        />
        {openWindow === 'projects' && (
          <div className={styles.windowSlot}>
            <Window title="Proyectos" icon={<FolderIcon />} onClose={closeWindow}>
              <ProjectExplorer key={projectSlug} initialSlug={projectSlug} />
            </Window>
          </div>
        )}
        {openWindow === 'contact' && (
          <div className={`${styles.windowSlot} ${styles.wide}`}>
            <Window title="Contacta conmigo" icon={<EnvelopeIcon />} onClose={closeWindow}>
              <Mailbox key={contactSubject} draftSubject={contactSubject} />
            </Window>
          </div>
        )}
        {openWindow === 'terminal' && (
          <div className={`${styles.windowSlot} ${styles.wide}`}>
            <Window
              title="C:\WINDOWS\system32\cmd.exe - ssh mayleth@portfolio"
              icon={<TerminalIcon />}
              onClose={closeWindow}
            >
              <Terminal
                onOpenContact={() => openContact()}
                onOpenProject={openProjects}
                onQuack={handleQuack}
              />
            </Window>
          </div>
        )}
        {quacking && <DuckFlock />}
      </main>
      <Taskbar muted={muted} onToggleMute={toggleMute} />
    </div>
  )
}

export default Desktop
