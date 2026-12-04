import { useState } from 'react'
import BootScreen from './components/BootScreen/BootScreen.tsx'

function App() {
  const [booting, setBooting] = useState(true)

  if (booting) {
    return <BootScreen onFinish={() => setBooting(false)} />
  }

  return <h1>MaylethOS XP</h1>
}

export default App
