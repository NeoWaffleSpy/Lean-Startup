import { useState } from 'react'
import { useStore, uid, log } from '../store'
import { TODAY, METIERS, JOURS, ETABLISSEMENTS, ATELIER_TYPES } from '../data'
import { Page, Card, Badge, Field, Tabs, Chips, Stat, Note, Table, Placeholder, fmtDate, dispoLabel, atelierLabel, byDate } from '../ui'

const artisanOf = (s, id) => s.artisans.find((a) => a.id === id)
const parcoursOf = (s, id) => s.parcours.find((p) => p.id === id)
const STADES = ['Demande', 'Mise en relation', 'En cours', 'Sortie prochaine', 'Relais']
const lastSession = (s, pid) => s.sessions.filter((x) => x.parcoursId === pid && x.statut === 'réalisée').sort(byDate).pop()

export function Tableau() {
  const { state } = useStore()
  const [stade, setStade] = useState('Tous')
  const [q, setQ] = useState('')
  const actifs = state.parcours.filter((p) => ['En cours', 'Sortie prochaine'].includes(p.stade))
  const weekEnd = '2026-12-14'
  const seancesSemaine = state.sessions.filter((x) => x.statut === 'confirmée' && x.date >= TODAY && x.date <= weekEnd).length
  const rows = state.parcours
    .filter((p) => stade === 'Tous' || p.stade === stade)
    .filter((p) => !q || `${p.personne} ${p.metier} ${artisanOf(state, p.artisanId)?.nom || ''}`.toLowerCase().includes(q.toLowerCase()))

  return (
    <Page title="Tableau de bord des parcours" subtitle="Qui suit quoi, avec qui, depuis quand, et à quel stade." actions={<a className="btn primary" href="#/spip/demandes/nouvelle">Nouvelle demande de mentorat</a>}>
      <div className="kpis">
        <Stat label="Parcours actifs" value={actifs.length} />
        <Stat label="Demandes à traiter" value={state.parcours.filter((p) => ['Demande', 'Mise en relation'].includes(p.stade)).length} />
        <Stat label="Séances cette semaine" value={seancesSemaine} />
        <Stat label="Notifications non traitées" value={state.alertes.filter((a) => !a.traitee).length} />
      </div>
      <Card>
        <div className="toolbar">
          <input type="search" placeholder="Rechercher (nom, métier, artisan)" value={q} onChange={(e) => setQ(e.target.value)} />
          <Chips options={['Tous', ...STADES]} value={stade} onChange={setStade} />
        </div>
        <Table columns={[
          { label: 'Personne', render: (p) => <strong>{p.personne}</strong> },
          { label: 'Métier', key: 'metier' },
          { label: 'Artisan', render: (p) => artisanOf(state, p.artisanId)?.nom || '—' },
          { label: 'Établissement', key: 'etab' },
          { label: 'Depuis', render: (p) => fmtDate(p.depuis) },
          { label: 'Dernière séance', render: (p) => fmtDate(lastSession(state, p.id)?.date) },
          { label: 'Stade', render: (p) => <Badge>{p.stade}</Badge> },
          {
            label: 'Actions', render: (p) => (
              <div className="row gap-s wrap">
                {p.stade === 'En cours' && <a className="btn small" href={`#/spip/planification/${p.id}`}>Planifier</a>}
                {['Demande', 'Mise en relation'].includes(p.stade) && <a className="btn small" href={`#/spip/demandes/${p.id}`}>Traiter</a>}
                {['Sortie prochaine', 'Relais'].includes(p.stade) && <a className="btn small" href={`#/spip/relais/${p.id}`}>Relais</a>}
              </div>
            ),
          },
        ]} rows={rows} collapsible keep={['Stade']} empty="Aucun parcours ne correspond." />
      </Card>
    </Page>
  )
}

function NouvelleDemande({ onCreated }) {
  const { update, notify } = useStore()
  const [form, setForm] = useState({ prenom: '', nom: '', metier: 'Menuiserie', motivation: '', sortie: '2027-06-01', etab: ETABLISSEMENTS[0] })
  const submit = (e) => {
    e.preventDefault()
    const id = uid()
    const { prenom, nom, ...rest } = form
    const personne = `${prenom.trim()} ${nom.trim()}`
    update((s) => {
      s.parcours.unshift({ id, personne, ...rest, artisanId: null, stade: 'Demande', depuis: TODAY })
      s.consentements[id] = { carnet: { ok: false, date: null }, relais: { ok: false, date: null }, portfolio: { ok: false, date: null }, etude: { ok: false, date: null } }
      log(s, 'spip', 'Création de demande', `Profil de ${personne}`)
    })
    notify(`Demande pour ${personne} créée`)
    onCreated(id)
  }
  return (
    <form className="card form" onSubmit={submit}>
      <h2>Nouvelle demande de mentorat</h2>
      <Note tone="neutral">Seules les données utiles au parcours sont saisies : nom, prénom, métier souhaité, motivation, date de sortie. Aucune information sur la condamnation.</Note>
      <div className="row gap wrap">
        <Field label="Prénom"><input required value={form.prenom} onChange={(e) => setForm({ ...form, prenom: e.target.value })} /></Field>
        <Field label="Nom"><input required value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} /></Field>
      </div>
      <Field label="Métier souhaité"><select value={form.metier} onChange={(e) => setForm({ ...form, metier: e.target.value })}>{METIERS.map((m) => <option key={m}>{m}</option>)}</select></Field>
      <Field label="Motivation"><textarea rows={3} required value={form.motivation} onChange={(e) => setForm({ ...form, motivation: e.target.value })} placeholder="Projet, expérience, attentes…" /></Field>
      <div className="row gap wrap">
        <Field label="Date de sortie prévue"><input type="date" value={form.sortie} min={TODAY} onChange={(e) => setForm({ ...form, sortie: e.target.value })} /></Field>
        <Field label="Établissement"><select value={form.etab} onChange={(e) => setForm({ ...form, etab: e.target.value })}>{ETABLISSEMENTS.map((x) => <option key={x}>{x}</option>)}</select></Field>
      </div>
      <button className="btn primary" type="submit">Créer la demande</button>
    </form>
  )
}

export function Demandes({ params }) {
  const { state, update, notify } = useStore()
  const demandes = state.parcours.filter((p) => ['Demande', 'Mise en relation'].includes(p.stade))
  const [sel, setSel] = useState(params[0] || demandes[0]?.id)
  const p = parcoursOf(state, sel)
  const charge = (aid) => state.parcours.filter((x) => x.artisanId === aid && ['En cours', 'Mise en relation', 'Sortie prochaine'].includes(x.stade)).length
  const suggestions = p ? state.artisans.filter((a) => a.statut === 'validé' && a.metier === p.metier).sort((a, b) => a.distance - b.distance) : []

  const propose = (aid) => {
    update((s) => {
      const x = parcoursOf(s, sel)
      x.artisanId = aid
      x.stade = 'Mise en relation'
      log(s, 'spip', 'Proposition de mise en relation', `${x.personne} ↔ ${artisanOf(s, aid).nom}`)
    })
    notify("Mise en relation proposée à l'artisan")
  }
  const validate = () => {
    update((s) => {
      const x = parcoursOf(s, sel)
      x.stade = 'En cours'
      x.depuis = TODAY
      log(s, 'spip', 'Validation du parcours', x.personne)
    })
    notify('Parcours validé : vous pouvez planifier les séances')
  }
  const cancel = () => update((s) => {
    const x = parcoursOf(s, sel)
    x.artisanId = null
    x.stade = 'Demande'
  })

  return (
    <Page title="Demandes de mentorat" subtitle="Profil de la personne, proposition de mise en relation, validation par l’organisation interne." actions={<a className="btn primary" href="#/spip/demandes/nouvelle">Nouvelle demande de mentorat</a>}>
      <div className="split">
        <Card title="À traiter" className="split-list" collapsible defaultOpen>
          <div className="list">
            {demandes.map((d) => (
              <button type="button" key={d.id} className={`list-item select ${sel === d.id ? 'active' : ''}`} onClick={() => setSel(d.id)}>
                <div className="grow"><strong>{d.personne}</strong><div className="small muted">{d.metier} · {d.etab}</div></div>
                <Badge>{d.stade}</Badge>
              </button>
            ))}
            {demandes.length === 0 && <p className="empty">Aucune demande en attente.</p>}
          </div>
        </Card>
        <div className="stack">
          {sel === 'nouvelle' && <NouvelleDemande onCreated={(id) => setSel(id)} />}
          {p && (
            <>
              <Card title={p.personne} actions={<Badge>{p.stade}</Badge>}>
                <dl className="dl">
                  <dt>Nom et prénom</dt><dd>{p.personne}</dd>
                  <dt>Métier souhaité</dt><dd>{p.metier}</dd>
                  <dt>Motivation</dt><dd>{p.motivation}</dd>
                  <dt>Sortie prévue</dt><dd>{fmtDate(p.sortie)}</dd>
                  <dt>Établissement</dt><dd>{p.etab}</dd>
                  <dt>Situation pénale</dt><dd className="muted">Non stockée sur la plateforme</dd>
                </dl>
              </Card>
              {p.stade === 'Demande' && (
                <Card title="Artisans suggérés" collapsible defaultOpen>
                  {suggestions.length === 0 && <p className="empty">Aucun artisan validé pour ce métier. <a href="#/spip/annuaire">Voir l'annuaire</a></p>}
                  <div className="list">
                    {suggestions.map((a) => {
                      const full = charge(a.id) >= a.filleulsMax
                      return (
                        <div className="list-item" key={a.id}>
                          <div className="grow">
                            <strong>{a.nom}</strong>
                            <div className="small muted">{a.ville} · {a.distance} km · {dispoLabel(a.dispos)}</div>
                            <div className="small muted">{atelierLabel(a.ateliers)} · {charge(a.id)} / {a.filleulsMax} filleuls</div>
                          </div>
                          <button className="btn small primary" disabled={full} onClick={() => propose(a.id)}>{full ? 'Complet' : 'Proposer'}</button>
                        </div>
                      )
                    })}
                  </div>
                </Card>
              )}
              {p.stade === 'Mise en relation' && (
                <Card title="Mise en relation">
                  <p>Proposée à <strong>{artisanOf(state, p.artisanId)?.nom}</strong> ({artisanOf(state, p.artisanId)?.metier}, {artisanOf(state, p.artisanId)?.ville}).</p>
                  <Note>L'artisan a accepté le parrainage. L’organisation interne valide pour lancer le parcours.</Note>
                  <div className="row gap wrap">
                    <button className="btn primary" onClick={validate}>Valider le parcours</button>
                    <button className="btn" onClick={cancel}>Choisir un autre artisan</button>
                    <a className="btn ghost" href="#/spip/messagerie">Contacter</a>
                  </div>
                </Card>
              )}
            </>
          )}
        </div>
      </div>
    </Page>
  )
}

export function Annuaire() {
  const { state } = useStore()
  const [metier, setMetier] = useState('Tous')
  const [distance, setDistance] = useState(50)
  const [jour, setJour] = useState('')
  const [atelier, setAtelier] = useState('')
  const charge = (aid) => state.parcours.filter((x) => x.artisanId === aid && ['En cours', 'Mise en relation', 'Sortie prochaine'].includes(x.stade)).length
  const list = state.artisans
    .filter((a) => a.statut === 'validé')
    .filter((a) => metier === 'Tous' || a.metier === metier)
    .filter((a) => a.distance <= distance)
    .filter((a) => !jour || a.dispos.some((d) => d.startsWith(jour)))
    .filter((a) => !atelier || a.ateliers.includes(atelier))
    .sort((a, b) => a.distance - b.distance)

  return (
    <Page title="Annuaire des artisans" subtitle="Artisans validés par la plateforme, autour de votre établissement.">
      <Card>
        <div className="filters">
          <Field label="Métier"><select value={metier} onChange={(e) => setMetier(e.target.value)}><option>Tous</option>{METIERS.map((m) => <option key={m}>{m}</option>)}</select></Field>
          <Field label={`Distance max : ${distance} km`}><input type="range" min="5" max="60" step="5" value={distance} onChange={(e) => setDistance(Number(e.target.value))} /></Field>
          <Field label="Disponible le"><select value={jour} onChange={(e) => setJour(e.target.value)}><option value="">Peu importe</option>{JOURS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></Field>
          <Field label="Type d'atelier"><select value={atelier} onChange={(e) => setAtelier(e.target.value)}><option value="">Tous</option>{Object.entries(ATELIER_TYPES).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></Field>
        </div>
      </Card>
      <p className="small muted">{list.length} artisan(s)</p>
      <div className="split reverse">
        <div className="cards-grid">
          {list.map((a) => (
            <Card key={a.id}>
              <div className="row between"><strong>{a.nom}</strong><Badge tone="neutral">{a.distance} km</Badge></div>
              <div className="small">{a.metier} · {a.ville}</div>
              <div className="small muted">{dispoLabel(a.dispos)}</div>
              <div className="small muted">{atelierLabel(a.ateliers)}</div>
              <div className="chips static">{a.savoirFaire.map((s) => <span className="chip" key={s}>{s}</span>)}</div>
              <div className="row between">
                <span className="small">{charge(a.id)} / {a.filleulsMax} filleuls</span>
                <a className="btn small" href="#/spip/demandes">Proposer</a>
              </div>
            </Card>
          ))}
          {list.length === 0 && <p className="empty">Aucun artisan ne correspond aux filtres.</p>}
        </div>
        <Placeholder label="Carte des artisans (à venir)" tall />
      </div>
    </Page>
  )
}

const SUIVI = {
  'proposée': ['En attente de l’artisan', 'warning'],
  'confirmée': ['Confirmée', 'success'],
  'à recontacter': ['Artisan indisponible — à recontacter', 'danger'],
  'annulée': ['Annulée — à replanifier', 'danger'],
}

export function Planification({ params }) {
  const { state, update, notify } = useStore()
  const actifs = state.parcours.filter((p) => p.stade === 'En cours' && p.artisanId)
  const [pid, setPid] = useState(params[0] && actifs.some((p) => p.id === params[0]) ? params[0] : actifs[0]?.id)
  const p = parcoursOf(state, pid)
  const a = p && artisanOf(state, p.artisanId)
  const salles = state.salles.filter((s) => !p || s.etab === p.etab)
  const [form, setForm] = useState({ date: '', heure: '14:00', duree: 2, salleId: '' })
  const salleId = form.salleId || salles[0]?.id

  const suivi = state.sessions
    .filter((x) => (x.date >= TODAY && ['proposée', 'confirmée'].includes(x.statut)) || x.statut === 'à recontacter' || (x.statut === 'annulée' && x.annulePar === 'artisan' && !x.replanifiee))
    .sort(byDate)
  const aContacter = actifs.filter((pp) => !state.sessions.some((x) => x.parcoursId === pp.id && x.date >= TODAY && ['proposée', 'confirmée'].includes(x.statut)))

  const propose = (e) => {
    e.preventDefault()
    update((s) => {
      s.sessions.push({ id: uid(), parcoursId: pid, artisanId: p.artisanId, date: form.date, heure: form.heure, duree: Number(form.duree), salleId, statut: 'proposée' })
      s.sessions.filter((x) => x.parcoursId === pid && ['à recontacter', 'annulée'].includes(x.statut)).forEach((x) => { x.replanifiee = true; if (x.statut === 'à recontacter') x.statut = 'annulée' })
      log(s, 'spip', 'Proposition de séance', `${p.personne} — ${fmtDate(form.date)}`)
    })
    setForm({ ...form, date: '' })
    notify(`Proposition envoyée à ${a.nom}`)
  }

  const reprogram = (x) => {
    setPid(x.parcoursId)
    setForm({ ...form, date: '' })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <Page title="Planification des séances" subtitle="L’organisation interne contacte l'artisan et fixe les dates avec lui. L'artisan accepte ou indique qu'il n'est pas disponible.">
      <div className="col2">
        <form className="card form" onSubmit={propose}>
          <h2>Proposer une séance</h2>
          <Field label="Parcours">
            <select value={pid} onChange={(e) => { setPid(e.target.value); setForm({ ...form, salleId: '' }) }}>
              {actifs.map((x) => <option key={x.id} value={x.id}>{x.personne} · {x.metier} · {artisanOf(state, x.artisanId)?.nom}</option>)}
            </select>
          </Field>
          {a && (
            <Note tone="neutral">
              <strong>{a.nom}</strong> — disponibilités indicatives : {dispoLabel(a.dispos)}
            </Note>
          )}
          <div className="row gap wrap">
            <Field label="Date"><input type="date" required min={TODAY} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></Field>
            <Field label="Heure"><select value={form.heure} onChange={(e) => setForm({ ...form, heure: e.target.value })}>{['09:00', '09:30', '10:00', '14:00', '14:30', '15:00'].map((h) => <option key={h}>{h}</option>)}</select></Field>
            <Field label="Durée (h)"><select value={form.duree} onChange={(e) => setForm({ ...form, duree: e.target.value })}>{[1, 1.5, 2, 2.5, 3].map((h) => <option key={h}>{h}</option>)}</select></Field>
          </div>
          <Field label="Salle">
            <select value={salleId} onChange={(e) => setForm({ ...form, salleId: e.target.value })}>{salles.map((s) => <option key={s.id} value={s.id}>{s.nom} — {s.etab}</option>)}</select>
          </Field>
          <button className="btn primary" type="submit" disabled={!p}>Proposer à l'artisan</button>
          <p className="small muted">La proposition apparaît dans l'agenda de l'artisan. Vous pouvez aussi l'appeler ou lui écrire dans la messagerie.</p>
        </form>

        <Card title="À contacter" collapsible defaultOpen>
          {aContacter.length === 0 && <p className="empty">Tous les parcours actifs ont une séance prévue.</p>}
          <div className="list">
            {aContacter.map((x) => (
              <div className="list-item" key={x.id}>
                <div className="grow"><strong>{x.personne}</strong><div className="small muted">{artisanOf(state, x.artisanId)?.nom} · aucune séance prévue</div></div>
                <button className="btn small" onClick={() => setPid(x.id)}>Planifier</button>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card title="Suivi des propositions" collapsible>
        <Table columns={[
          { label: 'Date', render: (x) => `${fmtDate(x.date, true)} · ${x.heure}` },
          { label: 'Parcours', render: (x) => parcoursOf(state, x.parcoursId)?.personne },
          { label: 'Artisan', render: (x) => artisanOf(state, x.artisanId)?.nom },
          { label: 'Statut', render: (x) => <Badge tone={SUIVI[x.statut][1]}>{SUIVI[x.statut][0]}</Badge> },
          {
            label: 'Actions', render: (x) => (['à recontacter', 'annulée'].includes(x.statut)
              ? <div className="row gap-s wrap"><button className="btn small primary" onClick={() => reprogram(x)}>Reproposer</button><a className="btn small ghost" href="#/spip/messagerie">Contacter</a></div>
              : <span className="small muted">—</span>),
          },
        ]} rows={suivi} empty="Aucune proposition en cours." />
      </Card>
    </Page>
  )
}

export function Alertes() {
  const { state, update, notify } = useStore()
  const [tab, setTab] = useState('ouvertes')
  const list = state.alertes.filter((a) => (tab === 'ouvertes' ? !a.traitee : a.traitee))
  const link = (a) => {
    const p = parcoursOf(state, a.parcoursId)
    if (['Séance annulée', 'Artisan indisponible', 'Séance manquée'].includes(a.type)) return [`#/spip/planification/${a.parcoursId}`, 'Replanifier']
    if (['Libération anticipée', 'Transfert'].includes(a.type)) return [`#/spip/relais/${a.parcoursId}`, 'Préparer le relais']
    if (p?.stade === 'Mise en relation') return [`#/spip/demandes/${a.parcoursId}`, 'Voir la demande']
    return ['#/spip/messagerie', 'Contacter']
  }
  const handle = (id) => {
    update((s) => { s.alertes.find((a) => a.id === id).traitee = true })
    notify('Alerte traitée')
  }

  return (
    <Page title="Notifications" subtitle="Transferts, libérations anticipées, séances manquées, parrains sans nouvelles.">
      <div className="row between wrap gap">
        <Tabs tabs={[['ouvertes', `Ouvertes (${state.alertes.filter((a) => !a.traitee).length})`], ['traitees', 'Traitées']]} value={tab} onChange={setTab} />
        <label className="inline-field small">
          Alerter si un parrain est sans nouvelles depuis
          <select value={state.prefs.seuilSemaines} onChange={(e) => update((s) => { s.prefs.seuilSemaines = Number(e.target.value) })}>
            {[2, 3, 4, 6].map((n) => <option key={n} value={n}>{n} semaines</option>)}
          </select>
        </label>
      </div>
      <div className="list">
        {list.map((a) => {
          const [href, label] = link(a)
          return (
            <Card key={a.id} className="alert-card">
              <div className="row between wrap gap">
                <div className="grow">
                  <div className="row gap-s wrap"><Badge tone={a.traitee ? 'neutral' : 'danger'}>{a.type}</Badge><strong>{parcoursOf(state, a.parcoursId)?.personne}</strong><span className="small muted">{fmtDate(a.date)}</span></div>
                  <p>{a.detail}</p>
                </div>
                <div className="actions-wrap">
                  <a className="btn small" href={href}>{label}</a>
                  {!a.traitee && <button className="btn small ghost" onClick={() => handle(a.id)}>Marquer comme traitée</button>}
                </div>
              </div>
            </Card>
          )
        })}
        {list.length === 0 && <p className="empty">Aucune alerte.</p>}
      </div>
    </Page>
  )
}

export function Relais({ params }) {
  const { state, update, notify } = useStore()
  const list = state.parcours.filter((p) => ['Sortie prochaine', 'Relais', 'En cours'].includes(p.stade)).sort((a, b) => a.sortie.localeCompare(b.sortie))
  const [sel, setSel] = useState(params[0] || list[0]?.id)
  const p = parcoursOf(state, sel)
  const consent = state.consentements[sel]?.relais
  const [dest, setDest] = useState('France Travail')
  const [items, setItems] = useState(['Compétences validées', 'Attestations', 'Carnet de progression', 'Contact du parrain'])
  const [message, setMessage] = useState('')

  const recordConsent = () => {
    update((s) => {
      s.consentements[sel] = s.consentements[sel] || {}
      s.consentements[sel].relais = { ok: true, date: TODAY }
      log(s, 'spip', 'Consentement recueilli', `${p.personne} — passage de relais`)
    })
    notify('Accord de la personne enregistré')
  }
  const transmit = () => {
    update((s) => {
      const x = parcoursOf(s, sel)
      x.stade = 'Relais'
      x.relais = { destinataire: dest, date: TODAY, elements: items }
      log(s, 'spip', 'Transmission', `Dossier ${x.personne} → ${dest}`)
    })
    notify(`Dossier transmis à ${dest}`)
  }

  return (
    <Page title="Passage de relais à la sortie" subtitle="Transmission du dossier au conseiller du milieu ouvert ou à France Travail, avec l'accord de la personne.">
      <div className="split">
        <Card title="Sorties à venir" className="split-list" collapsible defaultOpen>
          <div className="list">
            {list.map((x) => (
              <button type="button" key={x.id} className={`list-item select ${sel === x.id ? 'active' : ''}`} onClick={() => setSel(x.id)}>
                <div className="grow"><strong>{x.personne}</strong><div className="small muted">Sortie le {fmtDate(x.sortie)}</div></div>
                <Badge>{x.stade}</Badge>
              </button>
            ))}
          </div>
        </Card>
        {p && (
          <div className="stack">
            {p.stade === 'Relais' && p.relais ? (
              <Card title={`Dossier ${p.personne} transmis`}>
                <Note tone="success">Transmis à {p.relais.destinataire} le {fmtDate(p.relais.date)}.</Note>
                <p className="small muted">La personne retrouve son parcours, ses compétences et ses attestations dans son compte personnel.</p>
                <a className="btn" href="#/spip/journal">Voir le journal d'accès</a>
              </Card>
            ) : (
              <>
                <Card title="1. Accord de la personne">
                  {consent?.ok
                    ? <Note tone="success">Accord recueilli le {fmtDate(consent.date)}.</Note>
                    : (
                      <>
                        <Note tone="warning">Accord non recueilli : la transmission est bloquée.</Note>
                        <button className="btn" onClick={recordConsent}>Enregistrer l'accord (formulaire signé)</button>
                      </>
                    )}
                </Card>
                <Card title="2. Destinataire">
                  <Chips options={['Conseiller SPIP milieu ouvert', 'France Travail', 'Les deux']} value={dest} onChange={setDest} />
                </Card>
                <Card title="3. Éléments transmis">
                  {['Compétences validées', 'Attestations', 'Carnet de progression', 'Portfolio', 'Contact du parrain'].map((it) => (
                    <label className="check" key={it}><input type="checkbox" checked={items.includes(it)} onChange={() => setItems(items.includes(it) ? items.filter((x) => x !== it) : [...items, it])} /> {it}</label>
                  ))}
                  <label className="check disabled"><input type="checkbox" disabled /> Motif de condamnation — jamais transmis par la plateforme</label>
                  <Field label="Message au destinataire (facultatif)"><textarea rows={2} value={message} onChange={(e) => setMessage(e.target.value)} /></Field>
                </Card>
                <button className="btn primary" disabled={!consent?.ok || items.length === 0} onClick={transmit}>Transmettre le dossier</button>
              </>
            )}
          </div>
        )}
      </div>
    </Page>
  )
}

export function Ateliers() {
  const { state, update, notify } = useStore()
  const [tab, setTab] = useState('creneaux')
  const [salle, setSalle] = useState(state.salles[0].id)
  const [counted, setCounted] = useState([])
  const [consigne, setConsigne] = useState('')
  const actifs = state.parcours.filter((p) => p.stade === 'En cours' || p.stade === 'Sortie prochaine')
  const jourLabel = (k) => JOURS.find((j) => j[0] === k)?.[1]
  const creneaux = state.creneaux.filter((c) => c.salleId === salle)
  const materiel = state.materiel.filter((m) => m.salleId === salle)

  const book = (id, pid) => update((s) => { s.creneaux.find((c) => c.id === id).parcoursId = pid || null })
  const setEtat = (id, etat) => update((s) => { s.materiel.find((m) => m.id === id).etat = etat })
  const validateInventory = () => {
    update((s) => {
      s.inventaire = { date: `${TODAY} 16:00`, par: 'Mme Laurent' }
      log(s, 'spip', 'Inventaire validé', state.salles.find((x) => x.id === salle).nom)
    })
    setCounted([])
    notify('Inventaire validé')
  }

  return (
    <Page title="Gestion des ateliers" subtitle="Créneaux de salle, matériel, inventaire des outils, consignes de sécurité.">
      <div className="row between wrap gap">
        <Tabs tabs={[['creneaux', 'Créneaux'], ['materiel', 'Matériel et inventaire'], ['consignes', 'Consignes']]} value={tab} onChange={setTab} />
        {tab !== 'consignes' && (
          <select value={salle} onChange={(e) => { setSalle(e.target.value); setCounted([]) }} aria-label="Salle">
            {state.salles.map((s) => <option key={s.id} value={s.id}>{s.nom} — {s.etab}</option>)}
          </select>
        )}
      </div>

      {tab === 'creneaux' && (
        <Card title="Créneaux hebdomadaires" collapsible>
          <Table columns={[
            { label: 'Jour', render: (c) => jourLabel(c.jour) },
            { label: 'Horaire', key: 'heure' },
            { label: 'Statut', render: (c) => <Badge tone={c.parcoursId ? 'info' : 'success'}>{c.parcoursId ? `Réservé · ${parcoursOf(state, c.parcoursId)?.personne}` : 'Libre'}</Badge> },
            {
              label: 'Réservation', render: (c) => (
                <select value={c.parcoursId || ''} onChange={(e) => book(c.id, e.target.value)} aria-label="Réserver pour">
                  <option value="">Libre</option>
                  {actifs.map((p) => <option key={p.id} value={p.id}>{p.personne}</option>)}
                </select>
              ),
            },
          ]} rows={creneaux} />
        </Card>
      )}

      {tab === 'materiel' && (
        <div className="col2">
          <Card title="Matériel" collapsible>
            <Table columns={[
              { label: 'Outil', key: 'outil' },
              { label: 'Quantité', key: 'quantite' },
              { label: 'État', render: (m) => <select value={m.etat} onChange={(e) => setEtat(m.id, e.target.value)}>{['Bon', 'À réviser', 'Hors service'].map((x) => <option key={x}>{x}</option>)}</select> },
            ]} rows={materiel} empty="Aucun matériel pour cette salle." />
          </Card>
          <Card title="Inventaire de fin de séance">
            <p className="small muted">Dernier inventaire : {fmtDate(state.inventaire.date)} par {state.inventaire.par}</p>
            {materiel.map((m) => (
              <label className="check" key={m.id}><input type="checkbox" checked={counted.includes(m.id)} onChange={() => setCounted(counted.includes(m.id) ? counted.filter((x) => x !== m.id) : [...counted, m.id])} /> {m.outil} ({m.quantite})</label>
            ))}
            <button className="btn primary" disabled={!materiel.length || counted.length !== materiel.length} onClick={validateInventory}>Valider l'inventaire</button>
          </Card>
        </div>
      )}

      {tab === 'consignes' && (
        <Card title="Consignes de sécurité">
          <ol className="consignes">
            {state.consignes.map((c, i) => (
              <li key={c}><span className="grow">{c}</span><button className="btn small ghost" aria-label="Supprimer" onClick={() => update((s) => { s.consignes.splice(i, 1) })}>Supprimer</button></li>
            ))}
          </ol>
          <form className="row gap" onSubmit={(e) => { e.preventDefault(); if (consigne.trim()) { update((s) => { s.consignes.push(consigne.trim()) }); setConsigne('') } }}>
            <input className="grow" value={consigne} onChange={(e) => setConsigne(e.target.value)} placeholder="Ajouter une consigne" />
            <button className="btn" type="submit">Ajouter</button>
          </form>
        </Card>
      )}
    </Page>
  )
}

export const spipBadges = {
  alertes: (s) => s.alertes.filter((a) => !a.traitee).length,
  demandes: (s) => s.parcours.filter((p) => ['Demande', 'Mise en relation'].includes(p.stade)).length,
}
