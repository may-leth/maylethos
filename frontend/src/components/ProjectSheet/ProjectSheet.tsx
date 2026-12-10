import { useEffect, useRef, useState } from 'react'
import { fetchProject, type ProjectDetail } from '../../api/projects.ts'
import a11y from '../../styles/a11y.module.css'
import FolderIcon from '../Icons/FolderIcon.tsx'
import styles from './ProjectSheet.module.css'

type State =
  { status: 'loading' } | { status: 'error' } | { status: 'loaded'; project: ProjectDetail }

type ProjectSheetProps = {
  slug: string
}

function ProjectSheet({ slug }: ProjectSheetProps) {
  const [state, setState] = useState<State>({ status: 'loading' })
  const titleRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    const controller = new AbortController()
    fetchProject(slug, controller.signal)
      .then((project) => setState({ status: 'loaded', project }))
      .catch(() => {
        if (!controller.signal.aborted) {
          setState({ status: 'error' })
        }
      })
    return () => controller.abort()
  }, [slug])

  useEffect(() => {
    if (state.status === 'loaded') {
      titleRef.current?.focus()
    }
  }, [state.status])

  if (state.status === 'loading') {
    return (
      <p role="status" className={styles.message}>
        Cargando proyecto…
      </p>
    )
  }

  if (state.status === 'error') {
    return (
      <p role="alert" className={styles.message}>
        No se ha podido cargar el proyecto. Inténtalo más tarde.
      </p>
    )
  }

  const { project } = state

  return (
    <div className={styles.sheet}>
      <aside className={styles.tasks} aria-labelledby="project-tasks">
        <h4 id="project-tasks" className={styles.tasksTitle}>
          Tareas del proyecto
        </h4>
        <ul className={styles.taskList}>
          <li>
            <a
              className={styles.task}
              href={project.repositoryUrl}
              target="_blank"
              rel="noreferrer"
            >
              Ver código en GitHub
              <span className={a11y.visuallyHidden}> (se abre en otra pestaña)</span>
            </a>
          </li>
          {project.demoUrl && (
            <li>
              <a className={styles.task} href={project.demoUrl} target="_blank" rel="noreferrer">
                Abrir la demo
                <span className={a11y.visuallyHidden}> (se abre en otra pestaña)</span>
              </a>
            </li>
          )}
        </ul>
      </aside>
      <article className={styles.content}>
        <header className={styles.header}>
          <span className={styles.icon}>
            <FolderIcon />
          </span>
          <div>
            <h3 ref={titleRef} tabIndex={-1} className={styles.title}>
              {project.title}
            </h3>
            <p className={styles.summary}>{project.summary}</p>
          </div>
        </header>
        <ul className={styles.stack} aria-label="Tecnologías">
          {project.stack.map((technology) => (
            <li key={technology} className={styles.technology}>
              {technology}
            </li>
          ))}
        </ul>
        <section className={styles.section}>
          <h4 className={styles.sectionTitle}>El problema</h4>
          <p>{project.problem}</p>
        </section>
        <section className={styles.section}>
          <h4 className={styles.sectionTitle}>Mis decisiones</h4>
          <ul className={styles.decisions}>
            {project.decisions.map((decision) => (
              <li key={decision}>{decision}</li>
            ))}
          </ul>
        </section>
        <section className={styles.section}>
          <h4 className={styles.sectionTitle}>El resultado</h4>
          <p>{project.outcome}</p>
        </section>
      </article>
    </div>
  )
}

export default ProjectSheet
