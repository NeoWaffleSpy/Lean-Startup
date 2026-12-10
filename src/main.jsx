import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { StoreProvider } from './store.jsx'
import '@fontsource/roboto/300.css'
import '@fontsource/roboto/700.css'
import './index.css'
import { isStandalone } from './pwa.jsx'

if (isStandalone() && !window.location.hash.replace(/^#\/?/, '')) window.location.replace('#/connexion')

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <StoreProvider>
      <App />
    </StoreProvider>
  </StrictMode>,
)
