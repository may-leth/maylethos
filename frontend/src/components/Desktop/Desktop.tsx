import { useState } from 'react'
import ProjectList from '../ProjectList/ProjectList.tsx'
import Taskbar from '../Taskbar/Taskbar.tsx'
import Window from '../Window/Window.tsx'
import DesktopIcon from './DesktopIcon.tsx'
import styles from './Desktop.module.css'

function Desktop() {
  const [projectsOpen, setProjectsOpen] = useState(false)

  return (
    <div className={styles.desktop}>
      <main className={styles.workspace}>
        <h1 className={styles.visuallyHidden}>MaylethOS XP</h1>
        <div className={styles.icons}>
          <DesktopIcon label="Proyectos" onOpen={() => setProjectsOpen(true)}>
            <svg viewBox="0 0 48 48">
              <path d="M4 12a3 3 0 0 1 3-3h11l4 4h19a3 3 0 0 1 3 3v3H4z" fill="#e0ae3c" />
              <path d="M4 18h40v20a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z" fill="#f7d26a" />
            </svg>
          </DesktopIcon>
        </div>
        {projectsOpen && (
          <div className={styles.windowSlot}>
            <Window title="Proyectos" onClose={() => setProjectsOpen(false)}>
              <ProjectList />
            </Window>
          </div>
        )}
      </main>
      <Taskbar />
    </div>
  )
}

export default Desktop
