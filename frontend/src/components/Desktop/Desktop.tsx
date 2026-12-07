import { useState } from 'react'
import ContactForm from '../ContactForm/ContactForm.tsx'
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
        <h1 className={styles.visuallyHidden}>MaylethOS XP</h1>
        <div className={styles.icons}>
          <DesktopIcon label="Proyectos" onOpen={() => setOpenWindow('projects')}>
            <svg viewBox="0 0 48 48">
              <path d="M4 12a3 3 0 0 1 3-3h11l4 4h19a3 3 0 0 1 3 3v3H4z" fill="#e0ae3c" />
              <path d="M4 18h40v20a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z" fill="#f7d26a" />
            </svg>
          </DesktopIcon>
          <DesktopIcon label="Contacta conmigo" onOpen={() => setOpenWindow('contact')}>
            <svg viewBox="0 0 48 48">
              <rect
                x="4"
                y="10"
                width="40"
                height="28"
                rx="3"
                fill="#f4f1e8"
                stroke="#7f9db9"
                strokeWidth="2"
              />
              <path d="M5 12l19 14 19-14" fill="none" stroke="#0842d6" strokeWidth="2.5" />
            </svg>
          </DesktopIcon>
        </div>
        {openWindow === 'projects' && (
          <div className={styles.windowSlot}>
            <Window title="Proyectos" onClose={closeWindow}>
              <ProjectList />
            </Window>
          </div>
        )}
        {openWindow === 'contact' && (
          <div className={styles.windowSlot}>
            <Window title="Contacta conmigo" onClose={closeWindow}>
              <ContactForm />
            </Window>
          </div>
        )}
      </main>
      <Taskbar />
    </div>
  )
}

export default Desktop
