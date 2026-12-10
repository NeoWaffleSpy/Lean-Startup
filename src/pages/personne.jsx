import { useState } from 'react'
import { useStore, uid } from '../store'
import { PERSONNE_PARCOURS, TODAY, competencesFor } from '../data'
import { Page, Card, Badge, Progress, Field, Chips, Note, Placeholder, fmtDate, downloadFile } from '../ui'
import { DroitsContent } from './socle'

const usePersonne = () => {
  const { state } = useStore()
  const p = state.parcours.find((x) => x.id === PERSONNE_PARCOURS)
  const parrain = state.artisans.find((a) => a.id === p.artisanId)
  return { state, p, parrain }
}

export function Compte() {
  const { state, p, parrain } = usePersonne()
  const seances = state.sessions.filter((x) => x.parcoursId === p.id && x.statut === 'réalisée').length
  const all = competencesFor(p.metier)
  const steps = [
    ['Demande de parcours', fmtDate(p.depuis)],
    [`Parrainage avec ${parrain.nom}`, fmtDate(p.depuis)],
    [`Séances en détention (${Math.max(seances, 16)})`, 'avril → novembre 2026'],
    ['Sortie', fmtDate(p.sortie)],
    [`Relais vers ${p.relais?.destinataire || 'France Travail'}`, fmtDate(p.relais?.date)],
  ]
  const download = (t) => downloadFile(`${t.titre}.txt`, `${t.titre}\n\nSamir a suivi un parcours de ${p.metier.toLowerCase()} accompagné par ${parrain.nom}, artisan.\nCompétences validées : ${state.validations.map((v) => v.comp).join(', ')}.\n\nDocument de démonstration — sans valeur.\nÉmis le ${fmtDate(t.date)}.`)

  return (
    <Page title="Bonjour Samir" subtitle="Votre parcours, vos compétences et vos attestations, à garder après la sortie.">
      <div className="col2">
        <Card title="Mon parcours">
          <ol className="stepper vertical">
            {steps.map(([t, d]) => (
              <li key={t} className="done"><span className="dot">✓</span><span><strong>{t}</strong><br /><span className="small muted">{d}</span></span></li>
            ))}
            <li className="current"><span className="dot">→</span><span><strong>Insertion professionnelle</strong><br /><span className="small muted">Rendez-vous France Travail le 14 déc. 2026</span></span></li>
          </ol>
        </Card>
        <div className="stack">
          <Card title="Mon parrain">
            <p><strong>{parrain.nom}</strong><br /><span className="small muted">{parrain.metier} · {parrain.ville}</span></p>
            <a className="btn primary" href="#/personne/messagerie">Écrire à mon parrain</a>
          </Card>
          <Card title="Mon conseiller">
            <p><strong>M. Garnier</strong><br /><span className="small muted">France Travail · agence de Lorval</span></p>
            <a className="btn" href="#/personne/messagerie">Lui écrire</a>
          </Card>
        </div>
      </div>
      <div className="col2 even">
        <Card title="Compétences validées" collapsible>
          <Progress value={state.validations.length / all.length} label={`${state.validations.length} / ${all.length}`} />
          <ul className="comp-list">
            {all.map((c) => {
              const v = state.validations.find((x) => x.comp === c)
              return <li key={c}><span>{c}{v && <span className="small muted"> · {fmtDate(v.date)} par {v.par}</span>}</span><Badge tone={v ? 'success' : 'warning'}>{v ? 'Validée' : 'En cours'}</Badge></li>
            })}
          </ul>
        </Card>
        <Card title="Mes attestations" collapsible>
          <ul className="doc-list">
            {state.personneAttestations.map((t) => (
              <li key={t.id}><span className="grow">{t.titre}<br /><span className="small muted">{fmtDate(t.date)}</span></span><button className="btn small" onClick={() => download(t)}>Télécharger</button></li>
            ))}
          </ul>
          <a className="btn ghost" href="#/personne/portfolio">Voir mon portfolio</a>
        </Card>
      </div>
    </Page>
  )
}

export function Portfolio() {
  const { state, update, notify } = useStore()
  const p = state.parcours.find((x) => x.id === PERSONNE_PARCOURS)
  const consent = state.consentements[p.id]?.portfolio?.ok
  const [view, setView] = useState('edit')
  const [form, setForm] = useState({ titre: '', description: '', competences: [], public: true })
  const [photos, setPhotos] = useState({})
  const [pendingPhoto, setPendingPhoto] = useState(null)
  const items = view === 'public' ? state.portfolio.filter((x) => x.public) : state.portfolio

  const add = (e) => {
    e.preventDefault()
    const id = uid()
    update((s) => { s.portfolio.unshift({ id, ...form, date: TODAY }) })
    if (pendingPhoto) setPhotos({ ...photos, [id]: pendingPhoto })
    setPendingPhoto(null)
    setForm({ titre: '', description: '', competences: [], public: true })
    notify('Réalisation ajoutée')
  }
  const share = async () => {
    const link = `${window.location.origin}${window.location.pathname}#/portfolio/samir-7f3k`
    try { await navigator.clipboard.writeText(link) } catch { /* presse-papiers indisponible */ }
    notify('Lien employeur copié (démo)')
  }

  return (
    <Page title="Mon portfolio" subtitle="Photos de vos réalisations et compétences, à montrer à un futur employeur." actions={<button className="btn primary" onClick={share} disabled={!consent}>Partager avec un employeur</button>}>
      {!consent && <Note tone="warning">Le partage est désactivé. Vous pouvez l'activer dans « Mes consentements ».</Note>}
      <div className="row between wrap gap">
        <div className="tabs">
          <button className={view === 'edit' ? 'active' : ''} onClick={() => setView('edit')}>Ma vue</button>
          <button className={view === 'public' ? 'active' : ''} onClick={() => setView('public')}>Vue employeur</button>
        </div>
      </div>
      <div className={view === 'edit' ? 'split reverse' : ''}>
        <div className="cards-grid">
          {items.map((it) => (
            <Card key={it.id} className="portfolio-card">
              {photos[it.id] ? <img src={photos[it.id]} alt={it.titre} className="photo" /> : <Placeholder label="Photo" />}
              <strong>{it.titre}</strong>
              <span className="small muted">{fmtDate(it.date)}</span>
              {it.description && <p className="small">{it.description}</p>}
              <div className="chips static">{it.competences.map((c) => <span key={c} className="chip on">{c}</span>)}</div>
              {view === 'edit' && (
                <label className="check small"><input type="checkbox" checked={it.public} onChange={(e) => update((s) => { s.portfolio.find((x) => x.id === it.id).public = e.target.checked })} /> Visible par les employeurs</label>
              )}
            </Card>
          ))}
        </div>
        {view === 'edit' && (
          <form className="card form" onSubmit={add}>
            <h2>Ajouter une réalisation</h2>
            <Field label="Photo" hint="Démo : la photo reste sur votre appareil.">
              <input type="file" accept="image/*" onChange={(e) => { const f = e.target.files[0]; if (f) setPendingPhoto(URL.createObjectURL(f)) }} />
            </Field>
            <Field label="Titre"><input required value={form.titre} onChange={(e) => setForm({ ...form, titre: e.target.value })} /></Field>
            <Field label="Description"><textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
            <Field label="Compétences"><Chips multiple options={competencesFor(p.metier)} value={form.competences} onChange={(v) => setForm({ ...form, competences: v })} /></Field>
            <label className="check"><input type="checkbox" checked={form.public} onChange={(e) => setForm({ ...form, public: e.target.checked })} /> Visible par les employeurs</label>
            <button className="btn primary" type="submit">Ajouter</button>
          </form>
        )}
      </div>
    </Page>
  )
}

export function ProfilPersonne() {
  const { state, update, notify } = useStore()
  const p = state.parcours.find((x) => x.id === PERSONNE_PARCOURS)
  const saved = state.prefs.personne || { telephone: '', email: '', adresse: '', sms: true, email_notif: false, falc: false }
  const [form, setForm] = useState({ telephone: saved.telephone, email: saved.email, adresse: saved.adresse })
  const setPref = (k, v) => update((s) => { s.prefs.personne = { ...saved, [k]: v } })
  const save = (e) => {
    e.preventDefault()
    update((s) => { s.prefs.personne = { ...saved, ...form } })
    notify('Coordonnées enregistrées')
  }

  return (
    <Page title="Mon profil">
      <div className="col2 even">
        <Card title="Mes informations">
          <dl className="facts">
            <dt>Nom</dt><dd>{p.personne}</dd>
            <dt>Métier</dt><dd>{p.metier}</dd>
            <dt>Établissement</dt><dd>{p.etab}</dd>
            <dt>Début du parcours</dt><dd>{fmtDate(p.depuis)}</dd>
            <dt>Sortie</dt><dd>{fmtDate(p.sortie)}</dd>
          </dl>
          <p className="small muted">Pour corriger ces informations, demandez à votre conseiller.</p>
        </Card>
        <form className="card form" onSubmit={save}>
          <h2>Mes coordonnées</h2>
          <Field label="Téléphone"><input type="tel" value={form.telephone} onChange={(e) => setForm({ ...form, telephone: e.target.value })} placeholder="06 12 34 56 78" /></Field>
          <Field label="E-mail"><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="prenom.nom@exemple.fr" /></Field>
          <Field label="Adresse après la sortie"><input value={form.adresse} onChange={(e) => setForm({ ...form, adresse: e.target.value })} /></Field>
          <button className="btn primary" type="submit">Enregistrer</button>
        </form>
      </div>
      <h2 className="section-title">Paramètres</h2>
      <Card title="Notifications et lecture">
        <label className="check"><input type="checkbox" checked={saved.sms} onChange={(e) => setPref('sms', e.target.checked)} /> SMS pour mes rendez-vous</label>
        <label className="check"><input type="checkbox" checked={saved.email_notif} onChange={(e) => setPref('email_notif', e.target.checked)} /> E-mail quand je reçois un message</label>
        <label className="check"><input type="checkbox" checked={saved.falc} onChange={(e) => setPref('falc', e.target.checked)} /> Textes en version facile à lire</label>
      </Card>
      <h2 className="section-title">Droits d'accès</h2>
      <DroitsContent role="personne" />
    </Page>
  )
}
