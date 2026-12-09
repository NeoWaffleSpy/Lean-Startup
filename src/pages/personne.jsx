import { useState } from 'react'
import { useStore, uid } from '../store'
import { PERSONNE_PARCOURS, TODAY, competencesFor } from '../data'
import { Page, Card, Badge, Progress, Field, Chips, Note, Placeholder, fmtDate, byDate, downloadFile } from '../ui'
import { compStatus } from './artisan'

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
        <Card title="Compétences validées">
          <Progress value={state.validations.length / all.length} label={`${state.validations.length} / ${all.length}`} />
          <ul className="comp-list">
            {all.map((c) => {
              const v = state.validations.find((x) => x.comp === c)
              return <li key={c}><span>{c}{v && <span className="small muted"> · {fmtDate(v.date)} par {v.par}</span>}</span><Badge tone={v ? 'success' : 'warning'}>{v ? 'Validée' : 'En cours'}</Badge></li>
            })}
          </ul>
        </Card>
        <Card title="Mes attestations">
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

export function Livret({ params }) {
  const { state } = useStore()
  const options = state.parcours.filter((p) => p.artisanId && p.stade !== 'Mise en relation')
  const [pid, setPid] = useState(params[0] && options.some((p) => p.id === params[0]) ? params[0] : 'p1')
  const p = state.parcours.find((x) => x.id === pid)
  const parrain = state.artisans.find((a) => a.id === p.artisanId)
  const obs = state.observations.filter((o) => o.parcoursId === pid).sort(byDate)
  const comps = competencesFor(p.metier)
  const next = state.sessions.filter((x) => x.parcoursId === pid && x.statut === 'confirmée' && x.date >= TODAY).sort(byDate)[0]

  return (
    <Page title="Livret de progression" subtitle="Version imprimable remise par l’organisation interne ou le parrain pendant la détention." actions={<button className="btn primary" onClick={() => window.print()}>Imprimer</button>}>
      <div className="row gap no-print">
        <Field label="Parcours">
          <select value={pid} onChange={(e) => setPid(e.target.value)}>{options.map((o) => <option key={o.id} value={o.id}>{o.personne} · {o.metier}</option>)}</select>
        </Field>
      </div>
      <article className="livret">
        <header className="livret-head">
          <div>
            <h2>Mon livret de progression</h2>
            <p>{p.metier} · accompagné par {parrain?.nom}, artisan</p>
          </div>
          <div className="livret-id">
            <span><strong>{p.personne}</strong></span>
            <span>{p.etab}</span>
          </div>
        </header>
        <section>
          <h3>Mes compétences</h3>
          <table className="livret-table">
            <thead><tr><th>Compétence</th><th>Non abordée</th><th>En cours</th><th>Acquise</th></tr></thead>
            <tbody>
              {comps.map((c) => {
                const st = compStatus(obs, c)
                return (
                  <tr key={c}>
                    <td>{c}</td>
                    <td className="box">{st === 'Non abordée' ? '✕' : ''}</td>
                    <td className="box">{st === 'En cours d’acquisition' ? '✕' : ''}</td>
                    <td className="box">{st === 'Acquise' ? '✕' : ''}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </section>
        <section>
          <h3>Mes séances</h3>
          <table className="livret-table">
            <thead><tr><th>Date</th><th>Travaillé</th><th>Mot du parrain</th></tr></thead>
            <tbody>
              {obs.map((o) => <tr key={o.id}><td>{fmtDate(o.date)}</td><td>{o.competences.join(', ')}</td><td>{o.note || '—'}</td></tr>)}
              <tr><td className="blank" /><td className="blank" /><td className="blank" /></tr>
              <tr><td className="blank" /><td className="blank" /><td className="blank" /></tr>
            </tbody>
          </table>
        </section>
        <section className="livret-foot">
          <div><h3>Prochaine séance</h3><p>{next ? `${fmtDate(next.date, true)} à ${next.heure}` : 'Date communiquée par l’organisation interne'}</p></div>
          <div><h3>Mes objectifs</h3><p className="lines" /></div>
        </section>
        <section className="signatures">
          <span>Signature du parrain</span>
          <span>Signature de l’organisation interne</span>
          <span>Ma signature</span>
        </section>
      </article>
    </Page>
  )
}

export function Tablette() {
  const { state } = useStore()
  const p = state.parcours.find((x) => x.id === 'p1')
  const obs = state.observations.filter((o) => o.parcoursId === 'p1')
  const comps = competencesFor(p.metier)
  const acquired = comps.filter((c) => compStatus(obs, c) === 'Acquise').length
  const next = state.sessions.filter((x) => x.parcoursId === 'p1' && x.statut === 'confirmée' && x.date >= TODAY).sort(byDate)[0]
  const [tab, setTab] = useState('progression')

  return (
    <Page title="Version tablette en cellule" subtitle="Piste à terme, si l'administration pénitentiaire l'autorise. Consultation seule, sans messagerie ni internet.">
      <div className="tablet">
        <div className="tablet-screen">
          <div className="tablet-top"><strong>Mon parcours {p.metier.toLowerCase()}</strong><span className="small">{p.personne}</span></div>
          <div className="tabs">
            {[['progression', 'Progression'], ['seances', 'Séances'], ['fiches', 'Fiches métier']].map(([k, l]) => <button key={k} className={tab === k ? 'active' : ''} onClick={() => setTab(k)}>{l}</button>)}
          </div>
          {tab === 'progression' && (
            <div className="stack">
              <Progress value={acquired / comps.length} label={`${acquired} compétences acquises sur ${comps.length}`} />
              <ul className="comp-list">{comps.map((c) => <li key={c}><span>{c}</span><Badge>{compStatus(obs, c)}</Badge></li>)}</ul>
            </div>
          )}
          {tab === 'seances' && (
            <div className="stack">
              <Note>Prochaine séance : {next ? `${fmtDate(next.date, true)} à ${next.heure}` : 'à venir'}</Note>
              {obs.slice().reverse().map((o) => <div key={o.id} className="list-item"><span className="small muted">{fmtDate(o.date)}</span><span className="grow">{o.competences.join(', ')}</span></div>)}
            </div>
          )}
          {tab === 'fiches' && (
            <div className="cards-grid">
              {['Lire un plan', 'Les assemblages', 'Sécurité à l’atelier', 'Devenir menuisier : CAP et formations'].map((f) => <Card key={f}><Placeholder label="Illustration" /><strong>{f}</strong></Card>)}
            </div>
          )}
          <p className="small muted center">Messagerie indisponible en détention</p>
        </div>
      </div>
    </Page>
  )
}