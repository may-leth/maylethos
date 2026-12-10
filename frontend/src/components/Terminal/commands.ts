import { fetchProfile } from '../../api/profile.ts'
import { fetchProject, fetchProjects } from '../../api/projects.ts'
import { ApiError } from '../../api/request.ts'
import { pickJoke } from '../../content/jokes.ts'

export type CommandResult = {
  output: string[]
  action?: 'clear' | 'open-contact' | 'quack'
  load?: () => Promise<string[]>
  openProject?: string
}

export type CommandInfo = {
  command: string
  description: string
}

type Handler = (random: () => number) => CommandResult
type ProjectHandler = (slug: string) => CommandResult

export const COMMANDS: CommandInfo[] = [
  { command: 'help', description: 'qué puedo hacer' },
  { command: 'whoami', description: 'quién soy' },
  { command: 'dir', description: 'mis proyectos' },
  { command: 'type', description: 'resumen de un proyecto' },
  { command: 'open', description: 'abrir un proyecto' },
  { command: 'contacto', description: 'escríbeme' },
  { command: 'sudo contratar-mayleth', description: 'ya sabes' },
  { command: 'cls', description: 'limpiar pantalla' },
]

const HIDDEN_FILES = [' <OCULTO> cuac.exe', ' <OCULTO> fortune.exe']
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/
const NOT_FOUND = 'El sistema no puede encontrar el archivo especificado.'

const help: Handler = () => ({
  output: [
    `Comandos: ${COMMANDS.map(({ command }) => command).join(' · ')}`,
    'Dicen que hay comandos secretos... prueba dir /a',
  ],
})
const whoami: Handler = () => ({ output: ['GET /api/me'], load: loadProfile })
const dir: Handler = () => ({ output: ['GET /api/projects'], load: loadProjects })
const dirAll: Handler = () => ({ output: ['GET /api/projects'], load: loadAllFiles })
const clear: Handler = () => ({ output: [], action: 'clear' })
const contact: Handler = () => ({
  output: ['Abriendo Contacta conmigo...'],
  action: 'open-contact',
})
const hire: Handler = () => ({
  output: [
    '[sudo] contraseña para reclutador/a: ********',
    'Permiso concedido. Abriendo Contacta conmigo...',
  ],
  action: 'open-contact',
})
const quack: Handler = () => ({ output: ['¡CUAC!'], action: 'quack' })
const fortune: Handler = (random) => ({ output: [pickJoke(random)] })

const HANDLERS = new Map<string, Handler>([
  ['help', help],
  ['whoami', whoami],
  ['dir', dir],
  ['ls', dir],
  ['dir /a', dirAll],
  ['ls -a', dirAll],
  ['cls', clear],
  ['clear', clear],
  ['contacto', contact],
  ['sudo contratar-mayleth', hire],
  ['cuac', quack],
  ['cuac.exe', quack],
  ['fortune', fortune],
  ['fortune.exe', fortune],
])

const typeProject: ProjectHandler = (slug) => ({
  output: [`GET /api/projects/${slug}`],
  load: () => loadProjectSummary(slug),
})
const openProject: ProjectHandler = (slug) => ({
  output: [`Abriendo C:\\Proyectos\\${slug}...`],
  openProject: slug,
})

const PROJECT_HANDLERS = new Map<string, ProjectHandler>([
  ['type', typeProject],
  ['open', openProject],
])

export function runCommand(input: string, random: () => number = Math.random): CommandResult {
  const command = input.trim().toLowerCase()
  const handler = HANDLERS.get(command)
  if (handler) {
    return handler(random)
  }
  if (command.startsWith('rm ')) {
    return { output: ['rm: buen intento. Este backend tiene backups.'] }
  }
  const [name, ...rest] = command.split(/\s+/)
  const projectHandler = PROJECT_HANDLERS.get(name)
  if (projectHandler) {
    return runProjectCommand(name, rest.join(' '), projectHandler)
  }
  return {
    output: [
      `'${input.trim()}' no se reconoce como un comando interno o externo,`,
      'programa o archivo por lotes ejecutable. Prueba con help.',
    ],
  }
}

export function suggest(input: string): CommandInfo[] {
  const query = input.trim().toLowerCase()
  return query ? COMMANDS.filter(({ command }) => command.startsWith(query)) : COMMANDS
}

export function complete(input: string): string | undefined {
  const [match] = suggest(input)
  return input && match && match.command !== input ? match.command : undefined
}

function runProjectCommand(name: string, slug: string, handler: ProjectHandler): CommandResult {
  if (!slug) {
    return {
      output: [
        'La sintaxis del comando no es correcta.',
        `Uso: ${name} <proyecto>. Escribe dir para ver los proyectos.`,
      ],
    }
  }
  if (!SLUG.test(slug)) {
    return { output: [NOT_FOUND] }
  }
  return handler(slug)
}

async function loadProfile(): Promise<string[]> {
  const profile = await fetchProfile()
  return JSON.stringify(profile, null, 2).split('\n')
}

async function loadProjectFolders(): Promise<string[]> {
  const projects = await fetchProjects()
  return projects.map(({ slug }) => ` <DIR>  ${slug}`)
}

async function loadProjects(): Promise<string[]> {
  const folders = await loadProjectFolders()
  return [...folders, `        ${folders.length} directorios · 0 bugs (que sepamos)`]
}

async function loadAllFiles(): Promise<string[]> {
  return [...(await loadProjectFolders()), ...HIDDEN_FILES]
}

async function loadProjectSummary(slug: string): Promise<string[]> {
  try {
    const project = await fetchProject(slug)
    return [
      project.title,
      project.summary,
      `Stack: ${project.stack.join(', ')}`,
      `Para ver la ficha completa: open ${slug}`,
    ]
  } catch (error) {
    if (error instanceof ApiError && error.response.status === 404) {
      return [NOT_FOUND]
    }
    throw error
  }
}
