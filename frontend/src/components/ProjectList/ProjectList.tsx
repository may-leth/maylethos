import { useEffect, useState } from 'react'
import { fetchProjects, type ProjectSummary } from '../../api/projects.ts'
import { useLanguage } from '../../i18n/LanguageContext.ts'
import { useTexts } from '../../i18n/useTexts.ts'
import FolderIcon from '../Icons/FolderIcon.tsx'
import styles from './ProjectList.module.css'

type State =
  { status: 'loading' } | { status: 'error' } | { status: 'loaded'; projects: ProjectSummary[] }

type ProjectListProps = {
  onOpen: (slug: string) => void
}

function ProjectList({ onOpen }: ProjectListProps) {
  const texts = useTexts()
  const { language } = useLanguage()
  const [state, setState] = useState<State>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()
    fetchProjects(controller.signal)
      .then((projects) => setState({ status: 'loaded', projects }))
      .catch(() => {
        if (!controller.signal.aborted) {
          setState({ status: 'error' })
        }
      })
    return () => controller.abort()
  }, [language])

  if (state.status === 'loading') {
    return (
      <p role="status" className={styles.message}>
        {texts.projects.loadingList}
      </p>
    )
  }

  if (state.status === 'error') {
    return (
      <p role="alert" className={styles.message}>
        {texts.projects.listError}
      </p>
    )
  }

  return (
    <ul className={styles.folders}>
      {state.projects.map((project) => (
        <li key={project.slug}>
          <button
            type="button"
            className={styles.folder}
            data-slug={project.slug}
            onClick={() => onOpen(project.slug)}
          >
            <FolderIcon />
            {project.title}
          </button>
        </li>
      ))}
    </ul>
  )
}

export default ProjectList
