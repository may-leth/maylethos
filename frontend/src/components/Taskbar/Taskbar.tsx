import Clock from './Clock.tsx'
import styles from './Taskbar.module.css'

function Taskbar() {
  return (
    <footer className={styles.taskbar}>
      <div className={styles.tray}>
        <Clock />
      </div>
    </footer>
  )
}

export default Taskbar
