import { type CSSProperties, type ReactNode, useState } from 'react'
import { CV_FILES } from '../../content/chat.ts'
import { useMutePreference } from '../../hooks/useMutePreference.ts'
import { useTemporaryFlag } from '../../hooks/useTemporaryFlag.ts'
import { useWindowManager } from '../../hooks/useWindowManager.ts'
import { useLanguage } from '../../i18n/LanguageContext.ts'
import { useTexts } from '../../i18n/useTexts.ts'
import { type ChatSound, playChatSound } from '../../sound/chat.ts'
import { playQuack } from '../../sound/quack.ts'
import a11y from '../../styles/a11y.module.css'
import Bugsweeper from '../Bugsweeper/Bugsweeper.tsx'
import RankingView from '../Bugsweeper/RankingView.tsx'
import DuckFlock from '../DuckFlock/DuckFlock.tsx'
import DuckHelper from '../DuckHelper/DuckHelper.tsx'
import BugsweeperIcon from '../Icons/BugsweeperIcon.tsx'
import EnvelopeIcon from '../Icons/EnvelopeIcon.tsx'
import FolderIcon from '../Icons/FolderIcon.tsx'
import MayChatIcon from '../Icons/MayChatIcon.tsx'
import PdfIcon from '../Icons/PdfIcon.tsx'
import TerminalIcon from '../Icons/TerminalIcon.tsx'
import TrophyIcon from '../Icons/TrophyIcon.tsx'
import Mailbox from '../Mailbox/Mailbox.tsx'
import MayChat from '../MayChat/MayChat.tsx'
import ProjectExplorer from '../ProjectExplorer/ProjectExplorer.tsx'
import Taskbar from '../Taskbar/Taskbar.tsx'
import Terminal from '../Terminal/Terminal.tsx'
import Window from '../Window/Window.tsx'
import DesktopDownload from './DesktopDownload.tsx'
import DesktopIcon from './DesktopIcon.tsx'
import styles from './Desktop.module.css'

type WindowId = 'projects' | 'contact' | 'chat' | 'terminal' | 'bugsweeper' | 'ranking'

type WindowInfo = {
  icon: ReactNode
  size: 'normal' | 'wide' | 'compact'
}

const WINDOWS: Record<WindowId, WindowInfo> = {
  projects: { icon: <FolderIcon />, size: 'normal' },
  contact: { icon: <EnvelopeIcon />, size: 'wide' },
  chat: { icon: <MayChatIcon />, size: 'wide' },
  terminal: { icon: <TerminalIcon />, size: 'wide' },
  bugsweeper: { icon: <BugsweeperIcon />, size: 'compact' },
  ranking: { icon: <TrophyIcon />, size: 'compact' },
}

const SLOT_CLASSES = {
  normal: styles.windowSlot,
  wide: `${styles.windowSlot} ${styles.wide}`,
  compact: `${styles.windowSlot} ${styles.compact}`,
}

const QUACK_DURATION_MS = 3200
const TERMINAL_TITLE = 'C:\\WINDOWS\\system32\\cmd.exe - ssh mayleth@portfolio'

function Desktop() {
  const texts = useTexts()
  const { language } = useLanguage()
  const windows = useWindowManager<WindowId>()
  const [quacking, quack] = useTemporaryFlag(QUACK_DURATION_MS)
  const [muted, toggleMute] = useMutePreference()
  const [contactSubject, setContactSubject] = useState<string>()
  const [projectSlug, setProjectSlug] = useState<string>()
  const [ranking, setRanking] = useState<{ highlight?: string; version: number }>({ version: 0 })

  function openContact(subject?: string) {
    setContactSubject(subject)
    windows.open('contact')
  }

  function openProjects(slug?: string) {
    setProjectSlug(slug)
    windows.open('projects')
  }

  function openRanking(highlight?: string) {
    setRanking((current) => ({ highlight, version: current.version + 1 }))
    windows.open('ranking')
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

  function titleOf(id: WindowId) {
    return id === 'terminal' ? TERMINAL_TITLE : texts.windows[id]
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
            key={language}
            onOpenContact={() => openContact()}
            onSound={soundOutLoud}
            onQuack={handleQuack}
            onOpenBugsweeper={() => windows.open('bugsweeper')}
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
      case 'bugsweeper':
        return <Bugsweeper onOpenRanking={openRanking} />
      case 'ranking':
        return <RankingView key={ranking.version} highlight={ranking.highlight} />
    }
  }

  return (
    <div className={styles.desktop}>
      <main className={styles.workspace}>
        <h1 className={a11y.visuallyHidden}>MaylethOS XP</h1>
        <div className={styles.icons}>
          <DesktopIcon label={texts.windows.projects} onOpen={() => openProjects()}>
            <FolderIcon />
          </DesktopIcon>
          <DesktopIcon label={texts.windows.contact} onOpen={() => openContact()}>
            <EnvelopeIcon />
          </DesktopIcon>
          <DesktopIcon label={texts.windows.chat} onOpen={() => windows.open('chat')}>
            <MayChatIcon />
          </DesktopIcon>
          <DesktopIcon label={texts.windows.terminal} onOpen={() => windows.open('terminal')}>
            <TerminalIcon />
          </DesktopIcon>
          {CV_FILES.map(({ label, lang, href }) => (
            <DesktopDownload key={href} label={label} lang={lang} href={href}>
              <PdfIcon />
            </DesktopDownload>
          ))}
          <DesktopIcon label={texts.windows.bugsweeper} onOpen={() => windows.open('bugsweeper')}>
            <BugsweeperIcon />
          </DesktopIcon>
        </div>
        <DuckHelper
          hideOnSmallScreens={windows.active !== undefined}
          onOpenProjects={() => openProjects()}
          onOpenTerminal={() => windows.open('terminal')}
          onOpenContact={() => openContact()}
          onTeach={() => openContact(texts.duck.teachSubject)}
          onQuack={quackOutLoud}
        />
        {windows.windows.map(({ id, minimized, cascade }, index) => (
          <div
            key={id}
            className={SLOT_CLASSES[WINDOWS[id].size]}
            style={{ zIndex: index + 1, '--cascade': cascade } as CSSProperties}
            hidden={minimized}
            onPointerDown={() => windows.focus(id)}
            onFocus={() => windows.focus(id)}
          >
            <Window
              title={titleOf(id)}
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
          title: titleOf(id),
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
