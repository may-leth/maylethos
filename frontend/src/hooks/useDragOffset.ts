import { type PointerEvent, useRef, useState } from 'react'

type Offset = {
  x: number
  y: number
}

type DragStart = Offset & {
  pointerX: number
  pointerY: number
}

function clamp(value: number, max: number) {
  return Math.min(Math.max(value, 0), max)
}

export function useDragOffset() {
  const [offset, setOffset] = useState<Offset>({ x: 0, y: 0 })
  const start = useRef<DragStart | null>(null)

  function onPointerDown(event: PointerEvent<HTMLElement>) {
    if (event.button !== 0 || (event.target as Element).closest('button')) {
      return
    }
    event.currentTarget.setPointerCapture(event.pointerId)
    start.current = { ...offset, pointerX: event.clientX, pointerY: event.clientY }
  }

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    const drag = start.current
    if (!drag) {
      return
    }
    const { clientWidth, clientHeight } = document.documentElement
    setOffset({
      x: drag.x + clamp(event.clientX, clientWidth) - drag.pointerX,
      y: drag.y + clamp(event.clientY, clientHeight) - drag.pointerY,
    })
  }

  function stopDragging() {
    start.current = null
  }

  return {
    offset,
    dragHandlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: stopDragging,
      onPointerCancel: stopDragging,
    },
  }
}
