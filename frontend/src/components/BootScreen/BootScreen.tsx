import { useEffect, useEffectEvent } from 'react'
import { wakeUpApi } from '../../api/wakeUpApi.ts'
import { useTexts } from '../../i18n/useTexts.ts'
import styles from './BootScreen.module.css'

const MINIMUM_DURATION_MS = 1500

type BootScreenProps = {
  onFinish: () => void
}

function BootScreen({ onFinish }: BootScreenProps) {
  const finish = useEffectEvent(onFinish)
  const texts = useTexts()

  useEffect(() => {
    const controller = new AbortController()
    let timeoutId: ReturnType<typeof setTimeout> | undefined
    const minimumDuration = new Promise((resolve) => {
      timeoutId = setTimeout(resolve, MINIMUM_DURATION_MS)
    })
    const apiAwake = wakeUpApi(controller.signal).catch(() => undefined)

    Promise.all([minimumDuration, apiAwake]).then(() => finish())

    return () => {
      controller.abort()
      clearTimeout(timeoutId)
    }
  }, [])

  return (
    <div className={styles.screen}>
      <p className={styles.logo}>
        MaylethOS <span className={styles.edition}>XP</span>
      </p>
      <div className={styles.progress} role="progressbar" aria-label={texts.boot.starting}>
        <span className={styles.blocks} />
      </div>
      <p className={styles.message}>{texts.boot.starting}…</p>
      <button type="button" className={styles.skip} onClick={onFinish}>
        {texts.boot.skip}
      </button>
    </div>
  )
}

export default BootScreen
