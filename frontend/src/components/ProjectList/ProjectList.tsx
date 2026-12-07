import { useEffect, useState } from 'react'
import { fetchProjects, type ProjectSummary } from '../../api/projects.ts'
import styles from './ProjectList.module.css'

type State =
  { status: 'loading' } | { status: 'error' } | { status: 'loaded'; projects: ProjectSummary[] }

function ProjectList() {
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
    <ul className={styles.list}>
      {state.projects.map((project) => (
        <li key={project.slug} className={styles.project}>
          <h3 className={styles.title}>{project.title}</h3>
          <p className={styles.summary}>{project.summary}</p>
          <ul className={styles.stack} aria-label="Tecnologías">
            {project.stack.map((technology) => (
              <li key={technology} className={styles.technology}>
                {technology}
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  )
}

export default ProjectList
