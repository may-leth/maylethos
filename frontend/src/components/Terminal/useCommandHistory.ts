import { useState } from 'react'

export function useCommandHistory() {
  const [commands, setCommands] = useState<string[]>([])
  const [position, setPosition] = useState<number | null>(null)

  function add(command: string) {
    setCommands((previous) => [...previous, command])
    setPosition(null)
  }

  function previous(): string | undefined {
    if (commands.length === 0) {
      return undefined
    }
    const index = position === null ? commands.length - 1 : Math.max(0, position - 1)
    setPosition(index)
    return commands[index]
  }

  function next(): string | undefined {
    if (position === null) {
      return undefined
    }
    const index = position + 1
    if (index >= commands.length) {
      setPosition(null)
      return ''
    }
    setPosition(index)
    return commands[index]
  }

  function stopBrowsing() {
    setPosition(null)
  }

  return { add, previous, next, stopBrowsing }
}
