import { useEffect, useId, useRef, useState } from 'react'
import { useTexts } from '../../i18n/useTexts.ts'
import ProjectList from '../ProjectList/ProjectList.tsx'
import ProjectSheet from '../ProjectSheet/ProjectSheet.tsx'
import styles from './ProjectExplorer.module.css'

type ProjectExplorerProps = {
  initialSlug?: string
}

function ProjectExplorer({ initialSlug }: ProjectExplorerProps) {
  const [slug, setSlug] = useState<string | null>(initialSlug ?? null)
  const lastOpened = useRef<string | null>(initialSlug ?? null)
  const listRef = useRef<HTMLDivElement>(null)
  const addressId = useId()
  const texts = useTexts()

  useEffect(() => {
    if (slug === null && lastOpened.current !== null) {
      listRef.current?.querySelector<HTMLElement>(`[data-slug="${lastOpened.current}"]`)?.focus()
    }
  }, [slug])

  function open(projectSlug: string) {
    lastOpened.current = projectSlug
    setSlug(projectSlug)
  }

  return (
    <div className={styles.explorer}>
      <div className={styles.toolbar}>
        <button
          type="button"
          className={styles.back}
          disabled={slug === null}
          onClick={() => setSlug(null)}
        >
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <circle cx="10" cy="10" r="9" fill="#3fa531" />
            <path
              d="M12 5l-5 5 5 5"
              fill="none"
              stroke="#fff"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {texts.projects.back}
        </button>
        <label htmlFor={addressId} className={styles.addressLabel}>
          {texts.projects.address}
        </label>
        <input
          id={addressId}
          className={styles.address}
          readOnly
          value={`${texts.projects.folder}${slug ?? ''}`}
        />
      </div>
      <div ref={listRef} hidden={slug !== null}>
        <ProjectList onOpen={open} />
      </div>
      {slug !== null && <ProjectSheet slug={slug} />}
    </div>
  )
}

export default ProjectExplorer
