import { fetchProfile } from '../../api/profile.ts'
import { fetchProjects } from '../../api/projects.ts'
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

export const COMMANDS: CommandInfo[] = [
  { command: 'help', description: 'qué puedo hacer' },
  { command: 'whoami', description: 'quién soy' },
  { command: 'dir', description: 'mis proyectos' },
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

function usage(name: string): CommandResult {
  return {
    output: [
      'La sintaxis del comando no es correcta.',
      `Uso: ${name} <proyecto>. Escribe dir para ver los proyectos.`,
    ],
  }
}

function openCommand(slug: string): CommandResult {
  if (!slug) {
    return usage('open')
  }
  if (!SLUG.test(slug)) {
    return { output: [NOT_FOUND] }
  }
  return { output: [`Abriendo C:\\Proyectos\\${slug}...`], openProject: slug }
}

const PROJECT_COMMANDS = new Map<string, (slug: string) => CommandResult>([['open', openCommand]])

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
  const projectCommand = PROJECT_COMMANDS.get(name)
  if (projectCommand) {
    return projectCommand(rest.join(' '))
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
