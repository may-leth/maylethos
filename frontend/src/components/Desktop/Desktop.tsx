import Taskbar from '../Taskbar/Taskbar.tsx'
import styles from './Desktop.module.css'

function Desktop() {
  return (
    <div className={styles.desktop}>
      <main className={styles.workspace}>
        <h1 className={styles.visuallyHidden}>MaylethOS XP</h1>
      </main>
      <Taskbar />
    </div>
  )
}

export default Desktop
