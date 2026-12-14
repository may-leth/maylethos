import { type CSSProperties, type ReactNode, useState } from 'react'
import { CV_FILES } from '../../content/chat.ts'
import { useMutePreference } from '../../hooks/useMutePreference.ts'
import { useTemporaryFlag } from '../../hooks/useTemporaryFlag.ts'
import { useWindowManager } from '../../hooks/useWindowManager.ts'
import { type ChatSound, playChatSound } from '../../sound/chat.ts'
import { playQuack } from '../../sound/quack.ts'
import a11y from '../../styles/a11y.module.css'
import DuckFlock from '../DuckFlock/DuckFlock.tsx'
import DuckHelper from '../DuckHelper/DuckHelper.tsx'
import EnvelopeIcon from '../Icons/EnvelopeIcon.tsx'
import FolderIcon from '../Icons/FolderIcon.tsx'
import MayChatIcon from '../Icons/MayChatIcon.tsx'
import PdfIcon from '../Icons/PdfIcon.tsx'
import TerminalIcon from '../Icons/TerminalIcon.tsx'
import Mailbox from '../Mailbox/Mailbox.tsx'
import MayChat from '../MayChat/MayChat.tsx'
import ProjectExplorer from '../ProjectExplorer/ProjectExplorer.tsx'
import Taskbar from '../Taskbar/Taskbar.tsx'
import Terminal from '../Terminal/Terminal.tsx'
import Window from '../Window/Window.tsx'
import DesktopDownload from './DesktopDownload.tsx'
import DesktopIcon from './DesktopIcon.tsx'
import styles from './Desktop.module.css'

type WindowId = 'projects' | 'contact' | 'chat' | 'terminal'

type WindowInfo = {
  title: string
  icon: ReactNode
  wide: boolean
}

const WINDOWS: Record<WindowId, WindowInfo> = {
  projects: { title: 'Proyectos', icon: <FolderIcon />, wide: false },
  contact: { title: 'Contacta conmigo', icon: <EnvelopeIcon />, wide: true },
  chat: { title: 'MayChat', icon: <MayChatIcon />, wide: true },
  terminal: {
    title: 'C:\\WINDOWS\\system32\\cmd.exe - ssh mayleth@portfolio',
    icon: <TerminalIcon />,
    wide: true,
  },
}

const QUACK_DURATION_MS = 3200
const DUCK_PHRASE_SUBJECT = 'Frase para el pato'

function Desktop() {
  const windows = useWindowManager<WindowId>()
  const [quacking, quack] = useTemporaryFlag(QUACK_DURATION_MS)
  const [muted, toggleMute] = useMutePreference()
  const [contactSubject, setContactSubject] = useState<string>()
  const [projectSlug, setProjectSlug] = useState<string>()

  function openContact(subject?: string) {
    setContactSubject(subject)
    windows.open('contact')
  }

  function openProjects(slug?: string) {
    setProjectSlug(slug)
    windows.open('projects')
  }

  function quackOutLoud() {
    if (!muted) {
      playQuack()
    }
  }

  function soundOutLoud(sound: ChatSound) {
    if (!muted) {
      playChatSound(sound)
    }
  }

  function handleQuack() {
    quackOutLoud()
    quack()
  }

  function contentOf(id: WindowId) {
    switch (id) {
      case 'projects':
        return <ProjectExplorer key={projectSlug} initialSlug={projectSlug} />
      case 'contact':
        return <Mailbox key={contactSubject} draftSubject={contactSubject} />
      case 'chat':
        return (
          <MayChat
            onOpenContact={() => openContact()}
            onSound={soundOutLoud}
            onQuack={handleQuack}
          />
        )
      case 'terminal':
        return (
          <Terminal
            onOpenContact={() => openContact()}
            onOpenProject={openProjects}
            onQuack={handleQuack}
          />
        )
    }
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
          <DesktopIcon label="MayChat" onOpen={() => windows.open('chat')}>
            <MayChatIcon />
          </DesktopIcon>
          <DesktopIcon label="Símbolo del sistema" onOpen={() => windows.open('terminal')}>
            <TerminalIcon />
          </DesktopIcon>
          {CV_FILES.map(({ label, lang, href }) => (
            <DesktopDownload key={href} label={label} lang={lang} href={href}>
              <PdfIcon />
            </DesktopDownload>
          ))}
        </div>
        <DuckHelper
          hideOnSmallScreens={windows.active !== undefined}
          onOpenProjects={() => openProjects()}
          onOpenTerminal={() => windows.open('terminal')}
          onOpenContact={() => openContact()}
          onTeach={() => openContact(DUCK_PHRASE_SUBJECT)}
          onQuack={quackOutLoud}
        />
        {windows.windows.map(({ id, minimized, cascade }, index) => (
          <div
            key={id}
            className={WINDOWS[id].wide ? `${styles.windowSlot} ${styles.wide}` : styles.windowSlot}
            style={{ zIndex: index + 1, '--cascade': cascade } as CSSProperties}
            hidden={minimized}
            onPointerDown={() => windows.focus(id)}
            onFocus={() => windows.focus(id)}
          >
            <Window
              title={WINDOWS[id].title}
              icon={WINDOWS[id].icon}
              active={id === windows.active}
              onMinimize={() => windows.minimize(id)}
              onClose={() => windows.close(id)}
            >
              {contentOf(id)}
            </Window>
          </div>
        ))}
        {quacking && <DuckFlock />}
      </main>
      <Taskbar
        windows={windows.windows.map(({ id }) => ({
          id,
          title: WINDOWS[id].title,
          icon: WINDOWS[id].icon,
          active: id === windows.active,
        }))}
        muted={muted}
        onSelectWindow={windows.toggle}
        onToggleMute={toggleMute}
      />
    </div>
  )
}

export default Desktop
