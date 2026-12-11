import { useState } from 'react'

export type ManagedWindow<Id extends string> = {
  id: Id
  minimized: boolean
  cascade: number
}

export function useWindowManager<Id extends string>() {
  const [windows, setWindows] = useState<ManagedWindow<Id>[]>([])
  const active = windows.findLast((window) => !window.minimized)?.id

  function bringToFront(id: Id) {
    setWindows((current) => {
      const top = current.at(-1)
      if (top?.id === id && !top.minimized) {
        return current
      }
      const existing = current.find((window) => window.id === id)
      const cascade = existing ? existing.cascade : current.length
      return [...current.filter((window) => window.id !== id), { id, minimized: false, cascade }]
    })
  }

  function minimize(id: Id) {
    setWindows((current) =>
      current.map((window) => (window.id === id ? { ...window, minimized: true } : window)),
    )
  }

  function close(id: Id) {
    setWindows((current) => current.filter((window) => window.id !== id))
  }

  function toggle(id: Id) {
    if (id === active) {
      minimize(id)
    } else {
      bringToFront(id)
    }
  }

  return { windows, active, open: bringToFront, focus: bringToFront, minimize, close, toggle }
}
