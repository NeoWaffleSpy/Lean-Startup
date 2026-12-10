import { useState } from 'react'
import { useStore, uid, log, nowStamp } from '../store'
import { STATS, ETABLISSEMENTS } from '../data'
import { Page, Card, Badge, Field, Tabs, Stat, Note, Table, Bars, Columns, fmtDate, fmtStamp, downloadFile, toCsv } from '../ui'
import { DroitsContent } from './socle'

const DOCS = [['identite', "Pièce d'identité"], ['casier', 'Casier judiciaire (B3)'], ['assurance', 'Assurance RC']]

export function BackOffice() {
  const { state, update, notify } = useStore()
  const [tab, setTab] = useState('validation')
  const [selLitige, setSelLitige] = useState(state.litiges[0]?.id)
  const [resolution, setResolution] = useState('')
  const pending = state.artisans.filter((a) => a.statut === 'en attente')
  const litige = state.litiges.find((l) => l.id === selLitige)

  const decide = (id, ok) => {
    update((s) => {
      const a = s.artisans.find((x) => x.id === id)
      a.statut = ok ? 'validé' : 'refusé'
      log(s, 'spip', ok ? 'Artisan validé' : 'Artisan refusé', a.nom)
    })
    notify(ok ? 'Artisan validé : il apparaît dans l’annuaire' : 'Candidature refusée')
  }

  const quality = state.parcours.filter((p) => p.artisanId && ['En cours', 'Sortie prochaine'].includes(p.stade)).map((p) => {
    const ss = state.sessions.filter((x) => x.parcoursId === p.id)
    const lastObs = state.observations.filter((o) => o.parcoursId === p.id).map((o) => o.date).sort().pop()
    const annulees = ss.filter((x) => x.statut === 'annulée').length
    return { ...p, realisees: ss.filter((x) => x.statut === 'réalisée').length, annulees, lastObs, flag: annulees >= 1 && !lastObs ? 'À surveiller' : annulees >= 2 ? 'À surveiller' : 'OK' }
  })

  const setLitige = (statut) => {
    update((s) => {
      const l = s.litiges.find((x) => x.id === selLitige)
      l.statut = statut
      if (statut === 'Clôturé') l.resolution = resolution
      log(s, 'spip', `Litige ${statut.toLowerCase()}`, l.sujet)
    })
    setResolution('')
    notify(`Litige : ${statut.toLowerCase()}`)
  }

  return (
    <Page title="Back-office" subtitle="Validation des artisans, contrôle qualité, gestion des litiges.">
      <Tabs tabs={[['validation', `Validation (${pending.length})`], ['qualite', 'Contrôle qualité'], ['litiges', `Litiges (${state.litiges.filter((l) => l.statut !== 'Clôturé').length})`]]} value={tab} onChange={setTab} />

      {tab === 'validation' && (
        <div className="list">
          {pending.length === 0 && <p className="empty">Aucune candidature en attente.</p>}
          {pending.map((a) => {
            const complete = DOCS.every(([k]) => a.docs?.[k])
            return (
              <Card key={a.id}>
                <div className="row between wrap gap">
                  <div className="grow">
                    <strong>{a.nom}</strong>
                    <div className="small muted">{a.metier} · {a.ville} · inscrit le {fmtDate(a.depuis)}</div>
                  </div>
                  <Badge tone={complete ? 'success' : 'warning'}>{complete ? 'Dossier complet' : 'Dossier incomplet'}</Badge>
                </div>
                <div className="row gap wrap">
                  {DOCS.map(([k, l]) => <Badge key={k} tone={a.docs?.[k] ? 'success' : 'danger'}>{a.docs?.[k] ? '✓' : '✕'} {l}</Badge>)}
                </div>
                <div className="row gap wrap">
                  <button className="btn primary" disabled={!complete} onClick={() => decide(a.id, true)}>Valider</button>
                  <button className="btn" onClick={() => decide(a.id, false)}>Refuser</button>
                  <a className="btn ghost" href="#/spip/messagerie">Demander une pièce</a>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {tab === 'qualite' && (
        <Card title="Parcours actifs" collapsible>
          <Table columns={[
            { label: 'Parcours', render: (p) => <strong>{p.personne}</strong> },
            { label: 'Artisan', render: (p) => state.artisans.find((a) => a.id === p.artisanId)?.nom },
            { label: 'Séances réalisées', key: 'realisees' },
            { label: 'Annulées', key: 'annulees' },
            { label: 'Dernière observation', render: (p) => fmtDate(p.lastObs) },
            { label: 'Indicateur', render: (p) => <Badge tone={p.flag === 'OK' ? 'success' : 'warning'}>{p.flag}</Badge> },
            {
              label: 'Contrôle', render: (p) => (state.controles[p.id]
                ? <span className="small muted">Contrôlé le {fmtDate(state.controles[p.id])}</span>
                : <button className="btn small" onClick={() => update((s) => { s.controles[p.id] = '2026-12-08'; log(s, 'spip', 'Contrôle qualité', p.personne) })}>Marquer contrôlé</button>),
            },
          ]} rows={quality} />
        </Card>
      )}

      {tab === 'litiges' && (
        <div className="split">
          <Card title="Litiges" className="split-list" collapsible defaultOpen>
            <div className="list">
              {state.litiges.map((l) => (
                <button type="button" key={l.id} className={`list-item select ${selLitige === l.id ? 'active' : ''}`} onClick={() => setSelLitige(l.id)}>
                  <div className="grow"><strong>{l.sujet}</strong><div className="small muted">{l.parties}</div></div>
                  <Badge tone={l.statut === 'Clôturé' ? 'neutral' : l.statut === 'Ouvert' ? 'danger' : 'warning'}>{l.statut}</Badge>
                </button>
              ))}
            </div>
          </Card>
          {litige && (
            <Card title={litige.sujet} actions={<Badge tone={litige.statut === 'Clôturé' ? 'neutral' : 'warning'}>{litige.statut}</Badge>}>
              <dl className="dl">
                <dt>Parties</dt><dd>{litige.parties}</dd>
                <dt>Ouvert le</dt><dd>{fmtDate(litige.ouvert)}</dd>
                <dt>Description</dt><dd>{litige.detail}</dd>
                {litige.resolution && <><dt>Résolution</dt><dd>{litige.resolution}</dd></>}
              </dl>
              {litige.statut !== 'Clôturé' && (
                <div className="form">
                  {litige.statut === 'Ouvert' && <button className="btn" onClick={() => setLitige('En cours')}>Prendre en charge</button>}
                  <Field label="Résolution"><textarea rows={2} value={resolution} onChange={(e) => setResolution(e.target.value)} placeholder="Décision, médiation, suite donnée…" /></Field>
                  <div className="row gap wrap">
                    <button className="btn primary" disabled={!resolution.trim()} onClick={() => setLitige('Clôturé')}>Clôturer</button>
                    <a className="btn ghost" href="#/spip/messagerie">Contacter les parties</a>
                  </div>
                </div>
              )}
            </Card>
          )}
        </div>
      )}
    </Page>
  )
}

export function Stats() {
  const [period, setPeriod] = useState('2026')
  const d = STATS[period]
  const sortiesTotal = d.sorties.reduce((n, x) => n + x[1], 0)
  return (
    <Page title="Statistiques d'impact" subtitle="Les chiffres qui convainquent financeurs et établissements." actions={
      <select value={period} onChange={(e) => setPeriod(e.target.value)} aria-label="Période">
        {Object.entries(STATS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
      </select>
    }>
      <div className="kpis">
        <Stat label="Parcours lancés" value={d.lances} />
        <Stat label="En cours" value={d.enCours} />
        <Stat label="Abandons" value={d.abandons} sub={`${Math.round((d.abandons / d.lances) * 100)} % des parcours`} />
        <Stat label="Certifications" value={d.certifications} />
        <Stat label="En emploi 6 mois après la sortie" value={`${d.emploi6m} %`} />
      </div>
      <div className="col2 even">
        <Card title="Parcours lancés"><Columns data={d.periodes} /></Card>
        <Card title="Issue des parcours"><Bars data={d.issues} /></Card>
      </div>
      <div className="col2 even">
        <Card title="Situation 6 mois après la sortie">
          <Bars data={d.sorties.map(([l, v]) => [l, Math.round((v / sortiesTotal) * 100)])} max={100} unit=" %" />
          <p className="small muted">Sur {sortiesTotal} personnes sorties depuis plus de 6 mois et ayant accepté d'être recontactées.</p>
        </Card>
        <Card title="Par métier" collapsible>
          <Table columns={[
            { label: 'Métier', render: (r) => r.m },
            { label: 'Lancés', render: (r) => r.l },
            { label: 'Abandons', render: (r) => r.a },
            { label: 'Certifications', render: (r) => r.c },
          ]} rows={d.metiers.map(([m, l, a, c]) => ({ id: m, m, l, a, c }))} />
        </Card>
      </div>
      <Note tone="neutral">Statistiques agrégées et anonymisées : aucune donnée individuelle n'est exposée.</Note>
      <h2 className="section-title">Droits d'accès</h2>
      <DroitsContent role="spip" />
    </Page>
  )
}

const REPORTS = [
  ['financeurs', 'Bilan pour les financeurs'],
  ['etablissement', "Synthèse pour un établissement"],
]

export function Rapports() {
  const { state, update, notify } = useStore()
  const [type, setType] = useState('financeurs')
  const [period, setPeriod] = useState('2026')
  const [etab, setEtab] = useState(ETABLISSEMENTS[0])
  const d = STATS[period]
  const label = REPORTS.find((r) => r[0] === type)[1]
  const rows = [
    ['Indicateur', 'Valeur'],
    ['Période', d.label],
    ...(type === 'etablissement' ? [['Établissement', etab]] : []),
    ['Parcours lancés', type === 'etablissement' ? Math.round(d.lances * 0.6) : d.lances],
    ['Parcours en cours', type === 'etablissement' ? Math.round(d.enCours * 0.6) : d.enCours],
    ['Abandons', type === 'etablissement' ? Math.round(d.abandons * 0.6) : d.abandons],
    ['Certifications', type === 'etablissement' ? Math.round(d.certifications * 0.6) : d.certifications],
    ['En emploi à 6 mois (%)', d.emploi6m],
    ...d.metiers.map(([m, l]) => [`Parcours — ${m}`, type === 'etablissement' ? Math.round(l * 0.6) : l]),
  ]

  const exportCsv = () => {
    downloadFile(`rapport-${type}-${period}.csv`, toCsv(rows), 'text/csv;charset=utf-8')
    update((s) => {
      s.exports.unshift({ id: uid(), date: nowStamp(), rapport: label, periode: d.label, format: 'CSV' })
      log(s, 'spip', 'Export', `${label} (données agrégées)`)
    })
    notify('Rapport exporté')
  }

  return (
    <Page title="Rapports exportables" subtitle="Pour les financeurs et les établissements, à partir des données agrégées.">
      <div className="col2">
        <div className="stack">
          <Card title="Paramètres">
            <Field label="Rapport"><select value={type} onChange={(e) => setType(e.target.value)}>{REPORTS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></Field>
            <Field label="Période"><select value={period} onChange={(e) => setPeriod(e.target.value)}>{Object.entries(STATS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></Field>
            {type === 'etablissement' && <Field label="Établissement"><select value={etab} onChange={(e) => setEtab(e.target.value)}>{ETABLISSEMENTS.map((x) => <option key={x}>{x}</option>)}</select></Field>}
            <div className="row gap wrap">
              <button className="btn primary" onClick={exportCsv}>Exporter en CSV</button>
              <button className="btn" onClick={() => window.print()}>Imprimer / PDF</button>
            </div>
          </Card>
          <Card title="Historique des exports" collapsible>
            <Table columns={[
              { label: 'Date', render: (e) => fmtStamp(e.date) },
              { label: 'Rapport', key: 'rapport' },
              { label: 'Période', key: 'periode' },
              { label: 'Format', key: 'format' },
            ]} rows={state.exports} />
          </Card>
        </div>
        <Card title={`Aperçu — ${label}`} className="report-preview">
          <table className="table plain">
            <tbody>{rows.slice(1).map(([k, v]) => <tr key={k}><td>{k}</td><td className="num">{v}</td></tr>)}</tbody>
          </table>
        </Card>
      </div>
    </Page>
  )
}

export const plateformeBadges = {
  backoffice: (s) => s.artisans.filter((a) => a.statut === 'en attente').length + s.litiges.filter((l) => l.statut === 'Ouvert').length,
}
