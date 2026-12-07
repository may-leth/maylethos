import { useState } from 'react'
import a11y from '../../styles/a11y.module.css'
import EnvelopeIcon from '../Icons/EnvelopeIcon.tsx'
import FolderIcon from '../Icons/FolderIcon.tsx'
import Mailbox from '../Mailbox/Mailbox.tsx'
import ProjectList from '../ProjectList/ProjectList.tsx'
import Taskbar from '../Taskbar/Taskbar.tsx'
import Window from '../Window/Window.tsx'
import DesktopIcon from './DesktopIcon.tsx'
import styles from './Desktop.module.css'

type OpenWindow = 'projects' | 'contact' | null

function Desktop() {
  const [openWindow, setOpenWindow] = useState<OpenWindow>(null)
  const closeWindow = () => setOpenWindow(null)

  return (
    <div className={styles.desktop}>
      <main className={styles.workspace}>
        <h1 className={a11y.visuallyHidden}>MaylethOS XP</h1>
        <div className={styles.icons}>
          <DesktopIcon label="Proyectos" onOpen={() => setOpenWindow('projects')}>
            <FolderIcon />
          </DesktopIcon>
          <DesktopIcon label="Contacta conmigo" onOpen={() => setOpenWindow('contact')}>
            <EnvelopeIcon />
          </DesktopIcon>
        </div>
        {openWindow === 'projects' && (
          <div className={styles.windowSlot}>
            <Window title="Proyectos" icon={<FolderIcon />} onClose={closeWindow}>
              <ProjectList />
            </Window>
          </div>
        )}
        {openWindow === 'contact' && (
          <div className={`${styles.windowSlot} ${styles.wide}`}>
            <Window title="Contacta conmigo" icon={<EnvelopeIcon />} onClose={closeWindow}>
              <Mailbox />
            </Window>
          </div>
        )}
      </main>
      <Taskbar />
    </div>
  )
}

export default Desktop
