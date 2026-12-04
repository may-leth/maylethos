import { useEffect, useState } from 'react'

const TICK_MS = 1000

function formatTime(date: Date) {
  return date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
}

function Clock() {
  const [time, setTime] = useState(() => formatTime(new Date()))

  useEffect(() => {
    const intervalId = setInterval(() => setTime(formatTime(new Date())), TICK_MS)
    return () => clearInterval(intervalId)
  }, [])

  return <time>{time}</time>
}

export default Clock
