import { act, renderHook } from '@testing-library/react'
import type { PointerEvent } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useDragOffset } from './useDragOffset.ts'

const SCREEN = { width: 1000, height: 700 }

function pointer(
  clientX: number,
  clientY: number,
  options: { button?: number; target?: Element } = {},
) {
  const titleBar = document.createElement('header')
  return {
    button: options.button ?? 0,
    pointerId: 1,
    clientX,
    clientY,
    target: options.target ?? titleBar,
    currentTarget: { setPointerCapture: vi.fn() },
  } as unknown as PointerEvent<HTMLElement>
}

function renderDrag() {
  return renderHook(() => useDragOffset()).result
}

describe('useDragOffset', () => {
  beforeEach(() => {
    vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(SCREEN.width)
    vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(SCREEN.height)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('starts_without_offset', () => {
    expect(renderDrag().current.offset).toEqual({ x: 0, y: 0 })
  })

  it('follows_the_pointer_while_dragging', () => {
    const drag = renderDrag()
    const down = pointer(100, 100)

    act(() => drag.current.dragHandlers.onPointerDown(down))
    act(() => drag.current.dragHandlers.onPointerMove(pointer(150, 130)))

    expect(drag.current.offset).toEqual({ x: 50, y: 30 })
    expect(down.currentTarget.setPointerCapture).toHaveBeenCalledWith(1)
  })

  it('adds_a_new_drag_to_the_previous_one', () => {
    const drag = renderDrag()
    act(() => drag.current.dragHandlers.onPointerDown(pointer(100, 100)))
    act(() => drag.current.dragHandlers.onPointerMove(pointer(150, 130)))
    act(() => drag.current.dragHandlers.onPointerUp())

    act(() => drag.current.dragHandlers.onPointerDown(pointer(200, 200)))
    act(() => drag.current.dragHandlers.onPointerMove(pointer(210, 190)))

    expect(drag.current.offset).toEqual({ x: 60, y: 20 })
  })

  it.each(['onPointerUp', 'onPointerCancel'] as const)('stops_dragging_on_%s', (handler) => {
    const drag = renderDrag()
    act(() => drag.current.dragHandlers.onPointerDown(pointer(100, 100)))

    act(() => drag.current.dragHandlers[handler]())
    act(() => drag.current.dragHandlers.onPointerMove(pointer(300, 300)))

    expect(drag.current.offset).toEqual({ x: 0, y: 0 })
  })

  it('ignores_moves_without_a_drag', () => {
    const drag = renderDrag()

    act(() => drag.current.dragHandlers.onPointerMove(pointer(300, 300)))

    expect(drag.current.offset).toEqual({ x: 0, y: 0 })
  })

  it('does_not_drag_from_the_title_bar_buttons', () => {
    const drag = renderDrag()
    const button = document.createElement('button')

    act(() => drag.current.dragHandlers.onPointerDown(pointer(100, 100, { target: button })))
    act(() => drag.current.dragHandlers.onPointerMove(pointer(150, 130)))

    expect(drag.current.offset).toEqual({ x: 0, y: 0 })
  })

  it('does_not_drag_with_other_mouse_buttons', () => {
    const drag = renderDrag()

    act(() => drag.current.dragHandlers.onPointerDown(pointer(100, 100, { button: 2 })))
    act(() => drag.current.dragHandlers.onPointerMove(pointer(150, 130)))

    expect(drag.current.offset).toEqual({ x: 0, y: 0 })
  })

  it('keeps_the_pointer_inside_the_screen', () => {
    const drag = renderDrag()
    act(() => drag.current.dragHandlers.onPointerDown(pointer(100, 100)))

    act(() => drag.current.dragHandlers.onPointerMove(pointer(-500, 5000)))

    expect(drag.current.offset).toEqual({ x: -100, y: SCREEN.height - 100 })
  })
})
