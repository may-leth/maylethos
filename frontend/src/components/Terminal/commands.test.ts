import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchProfile } from '../../api/profile.ts'
import { fetchProject, fetchProjects, type ProjectDetail } from '../../api/projects.ts'
import { ApiError } from '../../api/request.ts'
import { JOKES } from '../../content/jokes.ts'
import { COMMANDS, complete, runCommand, suggest } from './commands.ts'

vi.mock('../../api/profile.ts')
vi.mock('../../api/projects.ts')

const PROJECTS = [
  { slug: 'document-heartbeat', title: 'Document Heartbeat', summary: '', stack: [] },
  { slug: 'peephole', title: 'Peephole', summary: '', stack: [] },
]

const DETAIL: ProjectDetail = {
  slug: 'document-heartbeat',
  title: 'Document Heartbeat',
  summary: 'Busca dentro de tus documentos.',
  stack: ['Java 21', 'Elasticsearch'],
  problem: '',
  decisions: [],
  outcome: '',
  repositoryUrl: 'https://github.com/may-leth/doc-heartbeat',
  videos: [],
}

describe('runCommand', () => {
  afterEach(() => {
    vi.resetAllMocks()
  })

  it('lists_the_commands_on_help_with_a_hint', () => {
    expect(runCommand('help')).toEqual({
      output: [
        'Comandos: help · whoami · dir · type · open · contacto · sudo contratar-mayleth · cls',
        'Dicen que hay comandos secretos... prueba dir /a',
      ],
    })
  })

  it('ignores_case_and_surrounding_spaces', () => {
    expect(runCommand('  HeLp  ')).toEqual(runCommand('help'))
  })

  it('shows_the_profile_request_and_loads_it_as_json', async () => {
    vi.mocked(fetchProfile).mockResolvedValue({ name: 'Ada', role: 'Backend', stack: ['Java'] })

    const result = runCommand('whoami')

    expect(result.output).toEqual(['GET /api/me'])
    expect(await result.load!()).toEqual([
      '{',
      '  "name": "Ada",',
      '  "role": "Backend",',
      '  "stack": [',
      '    "Java"',
      '  ]',
      '}',
    ])
  })

  it.each(['dir', 'ls'])('lists_the_projects_as_folders_with_%s', async (command) => {
    vi.mocked(fetchProjects).mockResolvedValue(PROJECTS)

    const result = runCommand(command)

    expect(result.output).toEqual(['GET /api/projects'])
    expect(await result.load!()).toEqual([
      ' <DIR>  document-heartbeat',
      ' <DIR>  peephole',
      '        2 directorios · 0 bugs (que sepamos)',
    ])
  })

  it.each(['dir /a', 'ls -a'])('reveals_the_hidden_files_with_%s', async (command) => {
    vi.mocked(fetchProjects).mockResolvedValue(PROJECTS)

    const result = runCommand(command)

    expect(result.output).toEqual(['GET /api/projects'])
    expect(await result.load!()).toEqual([
      ' <DIR>  document-heartbeat',
      ' <DIR>  peephole',
      ' <OCULTO> cuac.exe',
      ' <OCULTO> fortune.exe',
    ])
  })

  it.each(['cls', 'clear'])('clears_the_screen_with_%s', (command) => {
    expect(runCommand(command)).toEqual({ output: [], action: 'clear' })
  })

  it('opens_the_contact_window', () => {
    expect(runCommand('contacto')).toEqual({
      output: ['Abriendo Contacta conmigo...'],
      action: 'open-contact',
    })
  })

  it('grants_permission_to_hire_mayleth', () => {
    expect(runCommand('sudo contratar-mayleth')).toEqual({
      output: [
        '[sudo] contraseña para reclutador/a: ********',
        'Permiso concedido. Abriendo Contacta conmigo...',
      ],
      action: 'open-contact',
    })
  })

  it.each(['cuac', 'cuac.exe'])('quacks_with_%s', (command) => {
    expect(runCommand(command)).toEqual({ output: ['¡CUAC!'], action: 'quack' })
  })

  it.each([
    [0, JOKES.es[0]],
    [0.5, JOKES.es[7]],
    [0.99, JOKES.es[13]],
  ])('tells_a_fortune_for_random_%s', (randomValue, joke) => {
    expect(runCommand('fortune', () => randomValue)).toEqual({ output: [joke] })
  })

  it('tells_a_fortune_with_fortune_exe', () => {
    expect(runCommand('fortune.exe', () => 0)).toEqual({ output: [JOKES.es[0]] })
  })

  it('shows_a_project_summary_with_type', async () => {
    vi.mocked(fetchProject).mockResolvedValue(DETAIL)

    const result = runCommand('type document-heartbeat')

    expect(result.output).toEqual(['GET /api/projects/document-heartbeat'])
    expect(await result.load!()).toEqual([
      'Document Heartbeat',
      'Busca dentro de tus documentos.',
      'Stack: Java 21, Elasticsearch',
      'Para ver la ficha completa: open document-heartbeat',
    ])
    expect(fetchProject).toHaveBeenCalledWith('document-heartbeat')
  })

  it('reports_an_unknown_project_with_type', async () => {
    vi.mocked(fetchProject).mockRejectedValue(new ApiError(new Response(null, { status: 404 })))

    const result = runCommand('type no-existe')

    expect(await result.load!()).toEqual(['El sistema no puede encontrar el archivo especificado.'])
  })

  it('lets_other_api_errors_reach_the_terminal_with_type', async () => {
    const error = new ApiError(new Response(null, { status: 500 }))
    vi.mocked(fetchProject).mockRejectedValue(error)

    const result = runCommand('type document-heartbeat')

    await expect(result.load!()).rejects.toBe(error)
  })

  it('opens_a_project_with_open', () => {
    expect(runCommand('open document-heartbeat')).toEqual({
      output: ['Abriendo C:\\Proyectos\\document-heartbeat...'],
      openProject: 'document-heartbeat',
    })
  })

  it.each(['type', 'open'])('explains_how_to_use_%s_without_a_project', (command) => {
    expect(runCommand(`  ${command}  `)).toEqual({
      output: [
        'La sintaxis del comando no es correcta.',
        `Uso: ${command} <proyecto>. Escribe dir para ver los proyectos.`,
      ],
    })
  })

  it.each(['type ../../etc', 'open Peephole!', 'type document heartbeat'])(
    'rejects_names_that_are_not_projects_with_%j',
    (input) => {
      expect(runCommand(input)).toEqual({
        output: ['El sistema no puede encontrar el archivo especificado.'],
      })
      expect(fetchProject).not.toHaveBeenCalled()
    },
  )

  it('ignores_extra_spaces_and_case_in_project_commands', () => {
    expect(runCommand('OPEN    Document-Heartbeat').openProject).toBe('document-heartbeat')
  })

  it('refuses_to_delete_anything', () => {
    expect(runCommand('rm -rf /')).toEqual({
      output: ['rm: buen intento. Este backend tiene backups.'],
    })
  })

  it.each([' Format C: ', 'constructor'])('reports_unknown_commands_as_typed_%j', (input) => {
    expect(runCommand(input)).toEqual({
      output: [
        `'${input.trim()}' no se reconoce como un comando interno o externo,`,
        'programa o archivo por lotes ejecutable. Prueba con help.',
      ],
    })
  })
})

describe('suggest', () => {
  it('suggests_every_command_for_an_empty_input', () => {
    expect(suggest('  ')).toEqual(COMMANDS.es)
  })

  it('suggests_the_commands_that_start_with_the_input', () => {
    expect(suggest('C').map(({ command }) => command)).toEqual(['contacto', 'cls'])
  })

  it('keeps_the_secret_commands_out_of_the_suggestions', () => {
    expect(suggest('cu')).toEqual([])
    expect(suggest('fortune')).toEqual([])
  })

  it('suggests_nothing_when_no_command_matches', () => {
    expect(suggest('xyz')).toEqual([])
  })
})

describe('complete', () => {
  it('completes_with_the_first_matching_command', () => {
    expect(complete('sud')).toBe('sudo contratar-mayleth')
  })

  it.each(['', 'xyz', 'cls'])('does_not_complete_%j', (input) => {
    expect(complete(input)).toBeUndefined()
  })
})

describe('runCommand in English', () => {
  it('lists_the_english_commands', () => {
    expect(runCommand('help', Math.random, 'en').output[0]).toBe(
      'Commands: help · whoami · dir · type · open · contact · sudo hire-mayleth · cls',
    )
  })

  it.each([
    ['contact', 'open-contact'],
    ['sudo hire-mayleth', 'open-contact'],
    ['quack', 'quack'],
  ])('runs_the_english_alias_%s', (command, action) => {
    expect(runCommand(command, Math.random, 'en').action).toBe(action)
  })

  it('tells_a_joke_in_english', () => {
    expect(runCommand('fortune', () => 0, 'en')).toEqual({ output: [JOKES.en[0]] })
  })

  it('explains_unknown_commands_in_english', () => {
    expect(runCommand('xyz', Math.random, 'en').output[0]).toBe(
      "'xyz' is not recognized as an internal or external command,",
    )
  })

  it('suggests_and_completes_the_english_commands', () => {
    expect(suggest('c', 'en').map(({ command }) => command)).toEqual(['contact', 'cls'])
    expect(complete('sudo h', 'en')).toBe('sudo hire-mayleth')
  })

  it('works_with_the_projects_in_english', async () => {
    vi.mocked(fetchProjects).mockResolvedValue(PROJECTS)
    vi.mocked(fetchProject).mockResolvedValue(DETAIL)

    const folders = await runCommand('dir', Math.random, 'en').load!()
    const summary = await runCommand('type document-heartbeat', Math.random, 'en').load!()

    expect(folders.at(-1)).toContain('dir(s) · 0 bugs (that we know of)')
    expect(summary.at(-1)).toBe('To see the full sheet: open document-heartbeat')
    expect(runCommand('open document-heartbeat', Math.random, 'en').output).toEqual([
      'Opening C:\\Projects\\document-heartbeat...',
    ])
    expect(runCommand('type', Math.random, 'en').output[0]).toBe(
      'The syntax of the command is incorrect.',
    )
  })
})
