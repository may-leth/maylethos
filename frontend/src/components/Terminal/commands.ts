import { fetchProfile } from '../../api/profile.ts'
import { fetchProject, fetchProjects } from '../../api/projects.ts'
import { ApiError } from '../../api/request.ts'
import { pickJoke } from '../../content/jokes.ts'
import type { Texts } from '../../i18n/es.ts'
import type { Language } from '../../i18n/LanguageContext.ts'
import { TEXTS } from '../../i18n/useTexts.ts'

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

type TerminalTexts = Texts['terminal']
type Context = {
  language: Language
  random: () => number
  texts: TerminalTexts
}
type Handler = (context: Context) => CommandResult
type ProjectHandler = (slug: string, texts: TerminalTexts) => CommandResult

export const COMMANDS: Record<Language, CommandInfo[]> = {
  es: TEXTS.es.terminal.commands,
  en: TEXTS.en.terminal.commands,
}

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/

const help: Handler = ({ language, texts }) => ({
  output: [
    `${texts.commandList} ${COMMANDS[language].map(({ command }) => command).join(' · ')}`,
    texts.secretHint,
  ],
})
const whoami: Handler = () => ({ output: ['GET /api/me'], load: loadProfile })
const dir: Handler = ({ texts }) => ({
  output: ['GET /api/projects'],
  load: () => loadProjects(texts),
})
const dirAll: Handler = ({ texts }) => ({
  output: ['GET /api/projects'],
  load: () => loadAllFiles(texts),
})
const clear: Handler = () => ({ output: [], action: 'clear' })
const contact: Handler = ({ texts }) => ({
  output: [texts.openingContact],
  action: 'open-contact',
})
const hire: Handler = ({ texts }) => ({
  output: [texts.sudoPassword, texts.sudoGranted],
  action: 'open-contact',
})
const quack: Handler = ({ texts }) => ({ output: [texts.quack], action: 'quack' })
const fortune: Handler = ({ language, random }) => ({ output: [pickJoke(language, random)] })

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
  ['contact', contact],
  ['sudo contratar-mayleth', hire],
  ['sudo hire-mayleth', hire],
  ['cuac', quack],
  ['cuac.exe', quack],
  ['quack', quack],
  ['quack.exe', quack],
  ['fortune', fortune],
  ['fortune.exe', fortune],
])

const typeProject: ProjectHandler = (slug, texts) => ({
  output: [`GET /api/projects/${slug}`],
  load: () => loadProjectSummary(slug, texts),
})
const openProject: ProjectHandler = (slug, texts) => ({
  output: [texts.opening(slug)],
  openProject: slug,
})

const PROJECT_HANDLERS = new Map<string, ProjectHandler>([
  ['type', typeProject],
  ['open', openProject],
])

export function runCommand(
  input: string,
  random: () => number = Math.random,
  language: Language = 'es',
): CommandResult {
  const texts = TEXTS[language].terminal
  const command = input.trim().toLowerCase()
  const handler = HANDLERS.get(command)
  if (handler) {
    return handler({ language, random, texts })
  }
  if (command.startsWith('rm ')) {
    return { output: [texts.rm] }
  }
  const [name, ...rest] = command.split(/\s+/)
  const projectHandler = PROJECT_HANDLERS.get(name)
  if (projectHandler) {
    return runProjectCommand(name, rest.join(' '), projectHandler, texts)
  }
  return { output: texts.unknown(input.trim()) }
}

export function suggest(input: string, language: Language = 'es'): CommandInfo[] {
  const query = input.trim().toLowerCase()
  const commands = COMMANDS[language]
  return query ? commands.filter(({ command }) => command.startsWith(query)) : commands
}

export function complete(input: string, language: Language = 'es'): string | undefined {
  const [match] = suggest(input, language)
  return input && match && match.command !== input ? match.command : undefined
}

function runProjectCommand(
  name: string,
  slug: string,
  handler: ProjectHandler,
  texts: TerminalTexts,
): CommandResult {
  if (!slug) {
    return { output: texts.syntax(name) }
  }
  if (!SLUG.test(slug)) {
    return { output: [texts.notFound] }
  }
  return handler(slug, texts)
}

async function loadProfile(): Promise<string[]> {
  const profile = await fetchProfile()
  return JSON.stringify(profile, null, 2).split('\n')
}

async function loadProjectFolders(): Promise<string[]> {
  const projects = await fetchProjects()
  return projects.map(({ slug }) => ` <DIR>  ${slug}`)
}

async function loadProjects(texts: TerminalTexts): Promise<string[]> {
  const folders = await loadProjectFolders()
  return [...folders, texts.folders(folders.length)]
}

async function loadAllFiles(texts: TerminalTexts): Promise<string[]> {
  return [...(await loadProjectFolders()), ...texts.hiddenFiles]
}

async function loadProjectSummary(slug: string, texts: TerminalTexts): Promise<string[]> {
  try {
    const project = await fetchProject(slug)
    return [
      project.title,
      project.summary,
      `Stack: ${project.stack.join(', ')}`,
      texts.fullSheet(slug),
    ]
  } catch (error) {
    if (error instanceof ApiError && error.response.status === 404) {
      return [texts.notFound]
    }
    throw error
  }
}
