import { fetchProfile } from '../../api/profile.ts'
import { fetchProjects } from '../../api/projects.ts'

export type CommandResult = {
  output: string[]
  action?: 'clear' | 'open-contact'
  load?: () => Promise<string[]>
}

export type CommandInfo = {
  command: string
  description: string
}

export const COMMANDS: CommandInfo[] = [
  { command: 'help', description: 'qué puedo hacer' },
  { command: 'whoami', description: 'quién soy' },
  { command: 'dir', description: 'mis proyectos' },
  { command: 'contacto', description: 'escríbeme' },
  { command: 'sudo contratar-mayleth', description: 'ya sabes' },
  { command: 'cls', description: 'limpiar pantalla' },
]

export function runCommand(input: string): CommandResult {
  const command = input.trim().toLowerCase()

  if (command === 'help') {
    return { output: [`Comandos: ${COMMANDS.map(({ command }) => command).join(' · ')}`] }
  }
  if (command === 'whoami') {
    return { output: ['GET /api/me'], load: whoami }
  }
  if (command === 'dir' || command === 'ls') {
    return { output: ['GET /api/projects'], load: listProjects }
  }
  if (command === 'cls' || command === 'clear') {
    return { output: [], action: 'clear' }
  }
  if (command === 'contacto') {
    return { output: ['Abriendo Contacta conmigo...'], action: 'open-contact' }
  }
  if (command === 'sudo contratar-mayleth') {
    return {
      output: [
        '[sudo] contraseña para reclutador/a: ********',
        'Permiso concedido. Abriendo Contacta conmigo...',
      ],
      action: 'open-contact',
    }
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

async function whoami(): Promise<string[]> {
  const profile = await fetchProfile()
  return JSON.stringify(profile, null, 2).split('\n')
}

async function listProjects(): Promise<string[]> {
  const projects = await fetchProjects()
  return [
    ...projects.map(({ slug }) => ` <DIR>  ${slug}`),
    `        ${projects.length} directorios · 0 bugs (que sepamos)`,
  ]
}
