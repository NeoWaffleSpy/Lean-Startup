import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { initialState, AUTHORS } from './data'

const KEY = 'PRAM-poc-v2'
const Ctx = createContext(null)

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    if (saved) return saved
  } catch {
    localStorage.removeItem(KEY)
  }
  return structuredClone(initialState)
}

export const uid = () => Math.random().toString(36).slice(2, 9)

export function nowStamp() {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `2026-12-08 ${p(d.getHours())}:${p(d.getMinutes())}`
}

export function log(s, role, action, objet) {
  const qui = { artisan: 'Marc Lefèvre', spip: 'Mme Laurent', personne: 'Samir', plateforme: 'Équipe plateforme' }[role] || AUTHORS[role]
  s.journal.unshift({ id: uid(), date: nowStamp(), qui, role, action, objet })
}

export function StoreProvider({ children }) {
  const [state, setState] = useState(load)
  const [toast, setToast] = useState(null)
  const timer = useRef(null)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state))
  }, [state])

  const update = (fn) => setState((prev) => {
    const next = structuredClone(prev)
    fn(next)
    return next
  })

  const notify = (message) => {
    clearTimeout(timer.current)
    setToast(message)
    timer.current = setTimeout(() => setToast(null), 2600)
  }

  const reset = () => {
    setState(structuredClone(initialState))
    notify('Démo réinitialisée')
  }

  return (
    <Ctx.Provider value={{ state, update, notify, reset }}>
      {children}
      {toast && <div className="toast" role="status">{toast}</div>}
    </Ctx.Provider>
  )
}

export const useStore = () => useContext(Ctx)
