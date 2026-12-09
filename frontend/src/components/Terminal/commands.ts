import { fetchProfile } from '../../api/profile.ts'
import { fetchProjects } from '../../api/projects.ts'

export type CommandResult = {
  output: string[]
  action?: 'clear' | 'open-contact' | 'quack'
  load?: () => Promise<string[]>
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
  { command: 'contacto', description: 'escríbeme' },
  { command: 'sudo contratar-mayleth', description: 'ya sabes' },
  { command: 'cls', description: 'limpiar pantalla' },
]

export const FORTUNES = [
  'Funciona en mi máquina (y en Render).',
  'Arrancado en 43,8 s gracias a CDS.',
  'Ningún deploy se hizo en viernes.',
  'Compilado sin warnings (por fin).',
]

const HIDDEN_FILES = [' <OCULTO> cuac.exe', ' <OCULTO> fortune.exe']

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
const fortune: Handler = (random) => ({
  output: [FORTUNES[Math.floor(random() * FORTUNES.length)]],
})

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

export function runCommand(input: string, random: () => number = Math.random): CommandResult {
  const command = input.trim().toLowerCase()
  const handler = HANDLERS.get(command)
  if (handler) {
    return handler(random)
  }
  if (command.startsWith('rm ')) {
    return { output: ['rm: buen intento. Este backend tiene backups.'] }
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
