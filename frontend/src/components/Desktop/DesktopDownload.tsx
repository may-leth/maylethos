import type { ReactNode } from 'react'
import styles from './DesktopIcon.module.css'

type DesktopDownloadProps = {
  label: string
  href: string
  lang: string
  children: ReactNode
}

function DesktopDownload({ label, href, lang, children }: DesktopDownloadProps) {
  return (
    <a className={styles.icon} href={href} hrefLang={lang} lang={lang} download>
      <span className={styles.picture} aria-hidden="true">
        {children}
      </span>
      <span className={styles.label}>{label}</span>
    </a>
  )
}

export default DesktopDownload
