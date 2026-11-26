import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/onest'
import '@fontsource-variable/bricolage-grotesque'
import '@fontsource-variable/jetbrains-mono'
import './index.css'
import App from './App.jsx'
import { installTilt } from './ui/tilt'

installTilt()

// Wait (briefly) for the three web fonts before the first paint, so text does
// not render in a fallback face and then jump when the real font swaps in.
const fontsReady = Promise.all(
  ['400 1em "Onest Variable"', '600 1em "Bricolage Grotesque Variable"', '400 1em "JetBrains Mono Variable"']
    .map((f) => document.fonts?.load(f)),
).catch(() => {});
const cap = new Promise((r) => setTimeout(r, 800));

Promise.race([fontsReady, cap]).then(() => {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
})
