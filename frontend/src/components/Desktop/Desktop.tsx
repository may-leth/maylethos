import styles from './Desktop.module.css'

function Desktop() {
  return (
    <div className={styles.desktop}>
      <main className={styles.workspace}>
        <h1 className={styles.visuallyHidden}>MaylethOS XP</h1>
      </main>
    </div>
  )
}

export default Desktop
