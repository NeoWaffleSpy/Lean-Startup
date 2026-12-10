import { useEffect, useState } from 'react'

export const isStandalone = () =>
  window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true

const isIos = () => /iphone|ipad|ipod/i.test(window.navigator.userAgent) || (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1)

let deferred = null
const listeners = new Set()
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault()
  deferred = e
  listeners.forEach((fn) => fn(e))
})
window.addEventListener('appinstalled', () => {
  deferred = null
  listeners.forEach((fn) => fn(null))
})

export function InstallApp({ className = '' }) {
  const [prompt, setPrompt] = useState(deferred)
  const [help, setHelp] = useState(false)

  useEffect(() => {
    listeners.add(setPrompt)
    return () => listeners.delete(setPrompt)
  }, [])

  if (isStandalone()) return null

  if (prompt) {
    const install = async () => {
      prompt.prompt()
      await prompt.userChoice
      deferred = null
      setPrompt(null)
    }
    return <button type="button" className={`l-install ${className}`} onClick={install}>Installer l’application</button>
  }

  if (!isIos()) return null

  return (
    <span className={`l-install-wrap ${className}`}>
      <button type="button" className="l-install" aria-expanded={help} onClick={() => setHelp(!help)}>Installer l’application</button>
      {help && <span className="l-install-help" role="note">Dans Safari, touchez <strong>Partager</strong> puis <strong>Sur l’écran d’accueil</strong>.</span>}
    </span>
  )
}
