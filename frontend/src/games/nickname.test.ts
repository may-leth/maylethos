import { describe, expect, it } from 'vitest'
import { isValidNickname } from './nickname.ts'

describe('isValidNickname', () => {
  it.each(['may_dev', 'Peña Ñú', 'pato 42', 'a-b', 'dieciseis_letras'])(
    'accepts_%s',
    (nickname) => {
      expect(isValidNickname(nickname)).toBe(true)
    },
  )

  it.each(['ab', 'diecisiete_letras', ' may', 'may ', 'may  dev', '<b>may</b>', 'may😀'])(
    'rejects_%s',
    (nickname) => {
      expect(isValidNickname(nickname)).toBe(false)
    },
  )
})
