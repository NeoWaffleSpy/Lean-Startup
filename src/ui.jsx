import { useState } from 'react'
import { ATELIER_TYPES, CRENEAUX, JOURS } from './data'

const MONTHS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.']
const DAYS = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.']

export function fmtDate(iso, withDay = false) {
  if (!iso) return '—'
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number)
  const date = new Date(y, m - 1, d)
  const base = `${d} ${MONTHS[m - 1]} ${y}`
  return withDay ? `${DAYS[date.getDay()]} ${base}` : base
}

export function fmtStamp(stamp) {
  return `${fmtDate(stamp)} · ${stamp.slice(11, 16)}`
}

export const dayParts = (iso) => {
  const [y, m, d] = iso.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  return { day: d, month: MONTHS[m - 1], weekday: DAYS[date.getDay()] }
}

export function dispoLabel(dispos = []) {
  if (!dispos.length) return 'Non renseignées'
  return dispos.map((k) => {
    const [j, c] = k.split('-')
    const jour = JOURS.find((x) => x[0] === j)?.[1] || j
    const cr = CRENEAUX.find((x) => x[0] === c)?.[1] || c
    return `${jour} ${cr}`
  }).join(', ')
}

export const atelierLabel = (list = []) => list.map((k) => ATELIER_TYPES[k]).join(' · ')

const TONES = {
  'confirmée': 'success', 'réalisée': 'neutral', 'proposée': 'warning', 'annulée': 'danger', 'à recontacter': 'danger',
  'validé': 'success', 'validée': 'success', 'en attente': 'warning', 'refusé': 'danger', 'reçu': 'success', 'envoyé': 'info', 'à fournir': 'warning',
  'En cours': 'success', 'Demande': 'warning', 'Mise en relation': 'info', 'Sortie prochaine': 'warning', 'Relais': 'neutral',
  'Ouvert': 'danger', 'Clôturé': 'neutral', 'Acquise': 'success', 'En cours d’acquisition': 'warning', 'Non abordée': 'neutral',
}
export const toneFor = (v) => TONES[v] || 'neutral'

export function Page({ title, subtitle, actions, children }) {
  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>{title}</h1>
        </div>
        {actions && <div className="page-actions">{actions}</div>}
      </header>
      {children}
    </div>
  )
}

export function Card({ title, actions, children, className = '', collapsible = false, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen)
  const cls = collapsible ? ` collapsible${open ? ' open' : ''}` : ''
  return (
    <section className={`card ${className}${cls}`}>
      {(title || actions) && (
        <div className="card-head">
          {title && <h2>{title}</h2>}
          {actions}
          {collapsible && (
            <button type="button" className="row-toggle card-toggle" aria-expanded={open} aria-label={open ? 'Replier' : 'Déplier'} onClick={() => setOpen(!open)}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
            </button>
          )}
        </div>
      )}
      {collapsible ? <div className="card-body">{children}</div> : children}
    </section>
  )
}

export const Badge = ({ tone, children }) => <span className={`badge ${tone || toneFor(children)}`}>{children}</span>

export function Progress({ value, label }) {
  const pct = Math.max(0, Math.min(100, Math.round(value * 100)))
  return (
    <div className="progress">
      <div className="progress-bar"><span style={{ width: `${pct}%` }} /></div>
      {label !== undefined && <span className="small muted">{label}</span>}
    </div>
  )
}

export function ShowMore({ items, initial = 2, children }) {
  const [all, setAll] = useState(false)
  const extra = items.length - initial
  return (
    <>
      {children(all ? items : items.slice(0, initial))}
      {extra > 0 && (
        <button type="button" className="btn small ghost show-more" aria-expanded={all} onClick={() => setAll(!all)}>
          {all ? 'Afficher moins' : `Afficher plus (${extra})`}
        </button>
      )}
    </>
  )
}

export function Table({ columns, rows, empty = 'Aucun élément', collapsible = false, keep = [] }) {
  const [open, setOpen] = useState(() => new Set())
  const toggle = (id) => setOpen((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n })
  if (!rows.length) return <p className="empty">{empty}</p>
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>{columns.map((c) => <th key={c.label}>{c.label}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className={collapsible ? `collapsible ${open.has(r.id) ? 'open' : ''}` : undefined}>
              {columns.map((c, i) => (
                <td key={c.label} data-label={c.label} className={keep.includes(c.label) ? 'keep' : undefined}>
                  {c.render ? c.render(r) : r[c.key]}
                  {collapsible && i === 0 && (
                    <button type="button" className="row-toggle" aria-expanded={open.has(r.id)} aria-label={open.has(r.id) ? 'Replier' : 'Déplier'} onClick={() => toggle(r.id)}>
                      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
                    </button>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function Field({ label, hint, children }) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      {children}
      {hint && <small className="muted">{hint}</small>}
    </label>
  )
}

export function Tabs({ tabs, value, onChange }) {
  return (
    <div className="tabs" role="tablist">
      {tabs.map(([k, l]) => (
        <button key={k} type="button" role="tab" aria-selected={k === value} className={k === value ? 'active' : ''} onClick={() => onChange(k)}>{l}</button>
      ))}
    </div>
  )
}

export function Chips({ options, value, onChange, multiple = false }) {
  const isOn = (o) => (multiple ? value.includes(o) : value === o)
  const toggle = (o) => {
    if (!multiple) return onChange(o)
    onChange(value.includes(o) ? value.filter((x) => x !== o) : [...value, o])
  }
  return (
    <div className="chips">
      {options.map((o) => (
        <button key={o} type="button" className={`chip ${isOn(o) ? 'on' : ''}`} aria-pressed={isOn(o)} onClick={() => toggle(o)}>{o}</button>
      ))}
    </div>
  )
}

export function Stat({ label, value, sub }) {
  return (
    <div className="stat">
      <span className="small muted">{label}</span>
      <strong>{value}</strong>
      {sub && <span className="small muted">{sub}</span>}
    </div>
  )
}

export const Note = ({ children, tone = 'info' }) => <div className={`note ${tone}`}>{children}</div>

export const Placeholder = ({ label, tall }) => <div className={`placeholder ${tall ? 'tall' : ''}`}>{label}</div>

export function Bars({ data, max, unit = '' }) {
  const top = max || Math.max(...data.map((d) => d[1]), 1)
  return (
    <div className="bars">
      {data.map(([label, v]) => (
        <div className="bar-row" key={label}>
          <span className="bar-label">{label}</span>
          <div className="bar-track"><span style={{ width: `${(v / top) * 100}%` }} /></div>
          <span className="bar-value">{v}{unit}</span>
        </div>
      ))}
    </div>
  )
}

export function Columns({ data }) {
  const top = Math.max(...data.map((d) => d[1]), 1)
  return (
    <div className="columns">
      {data.map(([label, v]) => (
        <div className="col" key={label}>
          <span className="col-value">{v}</span>
          <div className="col-track"><span style={{ height: `${(v / top) * 100}%` }} /></div>
          <span className="col-label">{label}</span>
        </div>
      ))}
    </div>
  )
}

export function downloadFile(name, content, type = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  URL.revokeObjectURL(url)
}

export const toCsv = (rows) => '﻿' + rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\n')

export const byDate = (a, b) => (a.date + (a.heure || '')).localeCompare(b.date + (b.heure || ''))
