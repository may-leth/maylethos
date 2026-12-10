import { useEffect, useState } from 'react'
import { fetchProjects, type ProjectSummary } from '../../api/projects.ts'
import FolderIcon from '../Icons/FolderIcon.tsx'
import styles from './ProjectList.module.css'

type State =
  { status: 'loading' } | { status: 'error' } | { status: 'loaded'; projects: ProjectSummary[] }

type ProjectListProps = {
  onOpen: (slug: string) => void
}

function ProjectList({ onOpen }: ProjectListProps) {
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
  }, [])

  if (state.status === 'loading') {
    return (
      <p role="status" className={styles.message}>
        Cargando proyectos…
      </p>
    )
  }

  if (state.status === 'error') {
    return (
      <p role="alert" className={styles.message}>
        No se han podido cargar los proyectos. Inténtalo más tarde.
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
