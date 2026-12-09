import { describe, expect, it } from 'vitest'
import { COMMANDS, complete, runCommand, suggest } from './commands.ts'

describe('runCommand', () => {
  it('lists_the_commands_on_help', () => {
    expect(runCommand('help')).toEqual({
      output: ['Comandos: help · whoami · dir · contacto · sudo contratar-mayleth · cls'],
    })
  })

  it('ignores_case_and_surrounding_spaces', () => {
    expect(runCommand('  HeLp  ')).toEqual(runCommand('help'))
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

  it('refuses_to_delete_anything', () => {
    expect(runCommand('rm -rf /')).toEqual({
      output: ['rm: buen intento. Este backend tiene backups.'],
    })
  })

  it('reports_unknown_commands_as_typed', () => {
    expect(runCommand(' Format C: ')).toEqual({
      output: [
        "'Format C:' no se reconoce como un comando interno o externo,",
        'programa o archivo por lotes ejecutable. Prueba con help.',
      ],
    })
  })
})

describe('suggest', () => {
  it('suggests_every_command_for_an_empty_input', () => {
    expect(suggest('  ')).toEqual(COMMANDS)
  })

  it('suggests_the_commands_that_start_with_the_input', () => {
    expect(suggest('C').map(({ command }) => command)).toEqual(['contacto', 'cls'])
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
