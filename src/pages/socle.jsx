import { useEffect, useRef, useState } from 'react'
import { useStore, uid, log, nowStamp } from '../store'
import { AUTHORS, ROLE_LABELS, CONSENT_ITEMS, PERSONNE_PARCOURS, TODAY } from '../data'
import { Page, Card, Badge, Note, Table, Chips, fmtDate, fmtStamp, downloadFile, toCsv } from '../ui'

export function Messagerie({ role }) {
  const { state, update } = useStore()
  const convs = state.conversations.filter((c) => c.participants.includes(role))
  const [sel, setSel] = useState(window.innerWidth > 860 ? convs[0]?.id : null)
  const [text, setText] = useState('')
  const conv = convs.find((c) => c.id === sel)
  const end = useRef(null)

  useEffect(() => {
    end.current?.scrollIntoView({ block: 'nearest' })
  }, [sel, conv?.messages.length])

  const send = (e) => {
    e.preventDefault()
    if (!text.trim()) return
    update((s) => {
      s.conversations.find((c) => c.id === sel).messages.push({ id: uid(), role, auteur: AUTHORS[role], date: nowStamp(), texte: text.trim() })
    })
    setText('')
  }

  const others = (c) => c.participants.filter((p) => p !== role).map((p) => ROLE_LABELS[p]).join(', ')

  return (
    <Page title="Messagerie" subtitle="Échanges internes entre organisation interne, artisans, personnes et équipe, plutôt que des e-mails ou des SMS.">
      <div className={`messenger ${conv ? 'has-conv' : ''}`}>
        <div className="conv-list card">
          {convs.map((c) => {
            const last = c.messages[c.messages.length - 1]
            return (
              <button type="button" key={c.id} className={`conv-item ${sel === c.id ? 'active' : ''}`} onClick={() => setSel(c.id)}>
                <strong>{c.titre}</strong>
                <span className="small muted">{others(c) || 'Contact externe'}</span>
                {last && <span className="small muted ellipsis">{last.auteur} : {last.texte}</span>}
              </button>
            )
          })}
        </div>
        <div className="conv card">
          {conv ? (
            <>
              <div className="conv-head">
                <button className="btn small ghost back" onClick={() => setSel(null)}>← Retour</button>
                <div><strong>{conv.titre}</strong><div className="small muted">{others(conv)}</div></div>
              </div>
              <div className="messages">
                {conv.messages.map((m) => (
                  <div key={m.id} className={`msg ${m.role === role ? 'mine' : ''}`}>
                    <span className="small muted">{m.auteur} · {fmtStamp(m.date)}</span>
                    <p>{m.texte}</p>
                  </div>
                ))}
                <div ref={end} />
              </div>
              <form className="composer" onSubmit={send}>
                <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Écrire un message…" aria-label="Message" />
                <button className="btn primary" type="submit" disabled={!text.trim()}>Envoyer</button>
              </form>
              <p className="small muted pad">Ne partagez jamais d'informations sur la situation pénale dans la messagerie.</p>
            </>
          ) : <p className="empty">Choisissez une conversation.</p>}
        </div>
      </div>
    </Page>
  )
}

const MATRIX = [
  ['Nom et prénom de la personne', 'Ses filleuls', 'Lecture / écriture', 'Les siens', 'Lecture'],
  ['Adresse, téléphone, numéro d’écrou', 'Non stocké', 'Non stocké', 'Non stocké', 'Non stocké'],
  ['Projet (motivation, métier, date de sortie)', 'Lecture', 'Lecture / écriture', 'Lecture', 'Lecture'],
  ['Motif de condamnation, situation pénale', 'Jamais', 'Hors plateforme', 'Hors plateforme', 'Jamais'],
  ['Carnet de progression', 'Ses filleuls', 'Lecture', 'Le sien', 'Agrégé'],
  ['Agenda des séances', 'Les siennes', 'Lecture / écriture', 'Les siennes', '—'],
  ['Profil et documents des artisans', 'Le sien', 'Profil seul', '—', 'Lecture / validation'],
  ['Messagerie', 'Ses conversations', 'Ses conversations', 'Ses conversations', 'Ses conversations'],
  ['Statistiques d’impact', '—', 'Son établissement', '—', 'Agrégées'],
  ['Journal des accès', '—', 'Ses dossiers', 'Son dossier', 'Complet'],
]
const COLS = ['artisan', 'spip', 'personne', 'plateforme']
const NEVER = {
  artisan: ['Le motif de condamnation ou la situation pénale', 'Les dossiers des autres artisans'],
  spip: ['Les documents personnels des artisans (casier, assurance)', 'Les dossiers d’autres établissements'],
  personne: ['Les données des autres personnes', 'Les documents personnels de son parrain'],
  plateforme: ['Le motif de condamnation', 'Le contenu détaillé des carnets (seulement des indicateurs)'],
}

export function Droits({ role }) {
  return (
    <Page title="Droits d'accès" subtitle="Chacun ne voit que ce qui le concerne.">
      <Card title="Qui voit quoi">
        <div className="table-wrap">
          <table className="table matrix">
            <thead><tr><th>Donnée</th>{COLS.map((c) => <th key={c} className={c === role ? 'current' : ''}>{ROLE_LABELS[c]}</th>)}</tr></thead>
            <tbody>
              {MATRIX.map(([label, ...vals]) => (
                <tr key={label}>
                  <td>{label}</td>
                  {vals.map((v, i) => <td key={COLS[i]} data-label={ROLE_LABELS[COLS[i]]} className={`${COLS[i] === role ? 'current' : ''} ${['Jamais', '—', 'Hors plateforme', 'Non stocké'].includes(v) ? 'muted' : ''}`}>{v}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <div className="col2 even">
        <Card title={`Ce que vous ne voyez jamais (${ROLE_LABELS[role]})`}>
          <ul>{NEVER[role].map((n) => <li key={n}>{n}</li>)}</ul>
        </Card>
        <Card title="Données sensibles et RGPD">
          <ul>
            <li>Les données liées à une condamnation relèvent de l'article 10 du RGPD : la plateforme ne les stocke pas.</li>
            <li>Minimisation : seuls le nom, le prénom, le métier visé, la motivation et la date de sortie prévue sont stockés. Aucune donnée personnelle non pertinente (adresse, numéro d’écrou, situation familiale…).</li>
            <li>Chaque consultation de dossier est tracée dans le journal d'accès.</li>
            <li>Consentement de la personne recueilli pour chaque partage.</li>
            <li>Hébergement prévu en France ou dans l'Union européenne.</li>
          </ul>
          <Note tone="neutral">Démonstrateur : données fictives, enregistrées uniquement dans votre navigateur.</Note>
        </Card>
      </div>
    </Page>
  )
}

export function Journal({ role }) {
  const { state, update, notify } = useStore()
  const [filter, setFilter] = useState('Tous')
  const isPersonne = role === 'personne'
  const code = state.parcours.find((p) => p.id === PERSONNE_PARCOURS).personne
  const entries = state.journal
    .filter((j) => !isPersonne || j.objet.includes(code))
    .filter((j) => role !== 'spip' || j.role !== 'plateforme' || j.objet.includes('P-'))
    .filter((j) => filter === 'Tous' || ROLE_LABELS[j.role] === filter || (filter === 'Partenaires' && j.role === 'partenaire'))

  const toggle = (k, ok) => {
    update((s) => {
      s.consentements[PERSONNE_PARCOURS][k] = { ok, date: ok ? TODAY : null }
      log(s, 'personne', ok ? 'Consentement donné' : 'Consentement retiré', `${code} — ${CONSENT_ITEMS.find((c) => c[0] === k)[1]}`)
    })
    notify(ok ? 'Consentement enregistré' : 'Consentement retiré')
  }

  const exportCsv = () => downloadFile('journal-acces.csv', toCsv([['Date', 'Qui', 'Rôle', 'Action', 'Objet'], ...entries.map((j) => [j.date, j.qui, ROLE_LABELS[j.role] || 'Partenaire', j.action, j.objet])]), 'text/csv;charset=utf-8')

  const consentRows = Object.entries(state.consentements).map(([pid, c]) => ({ id: pid, code: state.parcours.find((p) => p.id === pid)?.personne, ...c })).filter((r) => r.personne)

  return (
    <Page title={isPersonne ? 'Mes consentements' : 'Consentements et journal des accès'} subtitle={isPersonne ? 'Vous décidez de ce qui est partagé, et vous voyez qui a consulté votre dossier.' : 'Traçabilité des consultations et des partages, consentement des personnes.'}>
      {isPersonne ? (
        <Card title="Mes accords">
          <div className="list">
            {CONSENT_ITEMS.map(([k, l]) => {
              const c = state.consentements[PERSONNE_PARCOURS][k]
              return (
                <div className="list-item" key={k}>
                  <div className="grow"><span>{l}</span>{c.ok && <div className="small muted">Accordé le {fmtDate(c.date)}</div>}</div>
                  <label className="switch"><input type="checkbox" checked={c.ok} onChange={(e) => toggle(k, e.target.checked)} /><span>{c.ok ? 'Oui' : 'Non'}</span></label>
                </div>
              )
            })}
          </div>
        </Card>
      ) : (
        <Card title="Consentements des personnes">
          <Table columns={[
            { label: 'Parcours', render: (r) => <strong>{r.personne}</strong> },
            ...CONSENT_ITEMS.map(([k, l]) => ({ label: l.split(' (')[0], render: (r) => <Badge tone={r[k]?.ok ? 'success' : 'neutral'}>{r[k]?.ok ? 'Oui' : 'Non'}</Badge> })),
          ]} rows={consentRows} />
        </Card>
      )}
      <Card title={isPersonne ? 'Qui a consulté mon dossier' : 'Journal des accès'} actions={role === 'plateforme' && <button className="btn small" onClick={exportCsv}>Exporter</button>}>
        {!isPersonne && <Chips options={['Tous', 'Organisation interne', 'Artisan', 'Équipe plateforme', 'Personne accompagnée', 'Partenaires']} value={filter} onChange={setFilter} />}
        <Table columns={[
          { label: 'Date', render: (j) => fmtStamp(j.date) },
          { label: 'Qui', render: (j) => <>{j.qui} <span className="small muted">({ROLE_LABELS[j.role] || 'Partenaire'})</span></> },
          { label: 'Action', key: 'action' },
          { label: 'Objet', key: 'objet' },
        ]} rows={entries} empty="Aucun accès enregistré." />
      </Card>
    </Page>
  )
}
