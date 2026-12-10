import { afterEach, describe, expect, it, vi } from 'vitest'
import { readStored, writeStored } from './safeStorage.ts'

const KEY = 'maylethos:test'

function blockStorage(method: 'getItem' | 'setItem') {
  vi.spyOn(Storage.prototype, method).mockImplementation(() => {
    throw new Error('Storage is blocked')
  })
}

describe('safeStorage', () => {
  afterEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
  })

  it('reads_a_stored_value', () => {
    localStorage.setItem(KEY, 'pato')

    expect(readStored(KEY)).toBe('pato')
  })

  it('reads_nothing_for_a_missing_value', () => {
    expect(readStored(KEY)).toBeNull()
  })

  it('reads_nothing_when_storage_is_blocked', () => {
    blockStorage('getItem')

    expect(readStored(KEY)).toBeNull()
  })

  it('writes_a_value', () => {
    writeStored(KEY, 'pato')

    expect(localStorage.getItem(KEY)).toBe('pato')
  })

  it('ignores_writes_when_storage_is_blocked', () => {
    blockStorage('setItem')

    expect(() => writeStored(KEY, 'pato')).not.toThrow()
  })
})
