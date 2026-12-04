import { useState } from 'react'
import BootScreen from './components/BootScreen/BootScreen.tsx'
import Desktop from './components/Desktop/Desktop.tsx'

function App() {
  const [booting, setBooting] = useState(true)

  if (booting) {
    return <BootScreen onFinish={() => setBooting(false)} />
  }

  return <Desktop />
}

export default App
