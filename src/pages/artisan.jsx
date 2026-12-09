import { useState } from 'react'
import { useStore, uid, log } from '../store'
import { ARTISAN_ID, TODAY, METIERS, JOURS, CRENEAUX, ATELIER_TYPES, ACCES_ETAPES, competencesFor } from '../data'
import { Page, Card, Badge, Progress, Field, Tabs, Chips, Stat, Note, Table, fmtDate, dayParts, byDate, downloadFile } from '../ui'

const salleLabel = (s, id) => {
  const salle = s.salles.find((x) => x.id === id)
  return salle ? `${salle.nom} — ${salle.etab}` : ''
}
const codeOf = (s, pid) => s.parcours.find((p) => p.id === pid)?.personne || ''

function DateBlock({ date }) {
  const d = dayParts(date)
  return (
    <div className="date-block">
      <span className="small">{d.weekday}</span>
      <strong>{d.day}</strong>
      <span className="small">{d.month}</span>
    </div>
  )
}

export function Agenda() {
  const { state, update, notify } = useStore()
  const mine = state.sessions.filter((x) => x.artisanId === ARTISAN_ID)
  const proposals = mine.filter((x) => x.statut === 'proposée').sort(byDate)
  const upcoming = mine.filter((x) => x.statut === 'confirmée' && x.date >= TODAY).sort(byDate)
  const history = mine.filter((x) => x.date < TODAY || ['annulée', 'à recontacter'].includes(x.statut)).filter((x) => x.statut !== 'proposée').sort(byDate).reverse()
  const observed = new Set(state.observations.map((o) => o.sessionId))

  const respond = (id, ok) => {
    update((s) => {
      const x = s.sessions.find((y) => y.id === id)
      x.statut = ok ? 'confirmée' : 'à recontacter'
      const code = codeOf(s, x.parcoursId)
      log(s, 'artisan', ok ? 'Proposition acceptée' : 'Proposition déclinée', `${code} — ${fmtDate(x.date)}`)
      if (!ok) s.alertes.unshift({ id: uid(), type: 'Artisan indisponible', parcoursId: x.parcoursId, date: TODAY, detail: `Marc Lefèvre n'est pas disponible le ${fmtDate(x.date)}. À recontacter pour une autre date.`, traitee: false })
    })
    notify(ok ? 'Séance confirmée, le SPIP est prévenu' : 'Le SPIP va vous recontacter pour une autre date')
  }

  const setPref = (k, v) => update((s) => { s.prefs[k] = v })

  return (
    <Page title="Agenda des séances" subtitle="Les dates sont fixées avec votre conseiller SPIP. Vous acceptez ou indiquez que vous n'êtes pas disponible.">
      {proposals.length > 0 && (
        <Card title={`Propositions du SPIP (${proposals.length})`} className="highlight">
          <div className="list">
            {proposals.map((x) => (
              <div className="list-item session" key={x.id}>
                <DateBlock date={x.date} />
                <div className="grow">
                  <strong>{x.heure} · {x.duree} h · avec {codeOf(state, x.parcoursId)}</strong>
                  <div className="small muted">{salleLabel(state, x.salleId)}</div>
                  <div className="small muted">Proposée par Mme Laurent (SPIP)</div>
                </div>
                <div className="actions-wrap">
                  <button className="btn primary" onClick={() => respond(x.id, true)}>Accepter</button>
                  <button className="btn" onClick={() => respond(x.id, false)}>Pas disponible</button>
                  <a className="btn ghost" href="#/artisan/messagerie">Répondre</a>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      <div className="col2">
        <Card title="Prochaines séances">
          {upcoming.length === 0 && <p className="empty">Aucune séance confirmée. Le SPIP vous proposera des dates.</p>}
          <div className="list">
            {upcoming.map((x) => (
              <div className="list-item session" key={x.id}>
                <DateBlock date={x.date} />
                <div className="grow">
                  <strong>{x.heure} · {x.duree} h · avec {codeOf(state, x.parcoursId)}</strong>
                  <div className="small muted">{salleLabel(state, x.salleId)}</div>
                  <Badge>confirmée</Badge>
                </div>
                <a className="btn danger-ghost" href={`#/artisan/annulation/${x.id}`}>Signaler une annulation</a>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Rappels">
          <label className="check"><input type="checkbox" checked={state.prefs.rappelSms} onChange={(e) => setPref('rappelSms', e.target.checked)} /> SMS la veille de la séance</label>
          <label className="check"><input type="checkbox" checked={state.prefs.rappelNotif} onChange={(e) => setPref('rappelNotif', e.target.checked)} /> Notification 2 h avant</label>
          <Note>Pensez à votre pièce d'identité : elle est demandée à chaque entrée en établissement.</Note>
        </Card>
      </div>

      <Card title="Historique">
        <div className="list">
          {history.map((x) => (
            <div className="list-item" key={x.id}>
              <div className="grow">
                <strong>{fmtDate(x.date, true)} · avec {codeOf(state, x.parcoursId)}</strong>
                {x.motif && <div className="small muted">Motif : {x.motif} ({x.annulePar})</div>}
              </div>
              <Badge>{x.statut}</Badge>
              {x.statut === 'réalisée' && !observed.has(x.id) && <a className="btn small" href={`#/artisan/carnet/${x.parcoursId}/${x.id}`}>Ajouter une observation</a>}
            </div>
          ))}
        </div>
      </Card>
    </Page>
  )
}

export function Annulation({ params }) {
  const { state, update } = useStore()
  const session = state.sessions.find((x) => x.id === params[0])
  const [motif, setMotif] = useState('Je suis indisponible')
  const [commentaire, setCommentaire] = useState('')
  const [done, setDone] = useState(false)

  if (!session) return <Page title="Signaler une annulation"><p className="empty">Séance introuvable.</p><a className="btn" href="#/artisan/agenda">Retour à l'agenda</a></Page>

  const submit = (e) => {
    e.preventDefault()
    update((s) => {
      const x = s.sessions.find((y) => y.id === session.id)
      x.statut = 'annulée'
      x.annulePar = 'artisan'
      x.motif = motif
      const code = codeOf(s, x.parcoursId)
      s.alertes.unshift({ id: uid(), type: 'Séance annulée', parcoursId: x.parcoursId, date: TODAY, detail: `Séance du ${fmtDate(x.date)} annulée par l'artisan (${motif.toLowerCase()}). À replanifier.${commentaire ? ` Commentaire : ${commentaire}` : ''}`, traitee: false })
      log(s, 'artisan', 'Annulation de séance', `${code} — ${fmtDate(x.date)}`)
    })
    setDone(true)
  }

  if (done || session.statut === 'annulée') {
    return (
      <Page title="Annulation enregistrée">
        <Card>
          <p><strong>La séance du {fmtDate(session.date, true)} est annulée.</strong></p>
          <p>Le SPIP a été prévenu et informera votre filleul. Votre conseillère vous recontactera pour fixer une nouvelle date avec vous.</p>
          <div className="row gap"><a className="btn primary" href="#/artisan/agenda">Retour à l'agenda</a><a className="btn" href="#/artisan/messagerie">Écrire au SPIP</a></div>
        </Card>
      </Page>
    )
  }

  return (
    <Page title="Signaler une annulation" subtitle="Prévenez le plus tôt possible : l'accès à l'établissement se prépare à l'avance.">
      <form className="card form narrow" onSubmit={submit}>
        <div className="recap">
          <DateBlock date={session.date} />
          <div>
            <strong>{session.heure} · avec {codeOf(state, session.parcoursId)}</strong>
            <div className="small muted">{salleLabel(state, session.salleId)}</div>
          </div>
        </div>
        <Field label="Motif">
          <Chips options={['Je suis indisponible', 'Problème de transport', 'Maladie', 'Autre']} value={motif} onChange={setMotif} />
        </Field>
        <Field label="Commentaire pour le SPIP (facultatif)">
          <textarea rows={3} value={commentaire} onChange={(e) => setCommentaire(e.target.value)} placeholder="Ex. : chantier décalé, je suis disponible la semaine suivante." />
        </Field>
        <Note>Vous n'avez pas à proposer de nouvelle date : le SPIP vous recontactera.</Note>
        <div className="row gap">
          <button className="btn danger" type="submit">Confirmer l'annulation</button>
          <a className="btn ghost" href="#/artisan/agenda">Retour</a>
        </div>
      </form>
    </Page>
  )
}

export function compStatus(observations, comp) {
  const n = observations.filter((o) => o.competences.includes(comp)).length
  if (n >= 2) return 'Acquise'
  if (n === 1) return 'En cours d’acquisition'
  return 'Non abordée'
}

export function Carnet({ params }) {
  const { state, update, notify } = useStore()
  const filleuls = state.parcours.filter((p) => p.artisanId === ARTISAN_ID && p.stade === 'En cours')
  const [pid, setPid] = useState(params[0] && filleuls.some((p) => p.id === params[0]) ? params[0] : filleuls[0]?.id)
  const p = filleuls.find((x) => x.id === pid)
  const sessionsDone = state.sessions.filter((x) => x.parcoursId === pid && x.statut === 'réalisée').sort(byDate).reverse()
  const obs = state.observations.filter((o) => o.parcoursId === pid).sort(byDate).reverse()
  const observed = new Set(obs.map((o) => o.sessionId))
  const firstFree = sessionsDone.find((x) => !observed.has(x.id))?.id || ''
  const [sessionId, setSessionId] = useState(params[1] || firstFree)
  const [comps, setComps] = useState([])
  const [attitude, setAttitude] = useState('Correcte')
  const [note, setNote] = useState('')

  if (!p) return <Page title="Carnet de progression"><p className="empty">Aucun filleul en cours.</p></Page>
  const list = competencesFor(p.metier)
  const acquired = list.filter((c) => compStatus(obs, c) === 'Acquise').length

  const switchTo = (id) => {
    setPid(id)
    const free = state.sessions.filter((x) => x.parcoursId === id && x.statut === 'réalisée' && !state.observations.some((o) => o.sessionId === x.id))
    setSessionId(free[0]?.id || '')
    setComps([])
  }

  const save = (e) => {
    e.preventDefault()
    const session = state.sessions.find((x) => x.id === sessionId)
    update((s) => {
      s.observations.push({ id: uid(), sessionId, parcoursId: pid, date: session?.date || TODAY, competences: comps, attitude, note })
      log(s, 'artisan', 'Observation ajoutée', `Carnet ${p.personne}`)
    })
    setComps([])
    setNote('')
    setSessionId('')
    notify('Observation enregistrée')
  }

  return (
    <Page title="Carnet de progression" subtitle="Quelques clics après chaque séance, depuis votre téléphone.">
      <Tabs tabs={filleuls.map((f) => [f.id, f.personne])} value={pid} onChange={switchTo} />
      <Note tone="neutral">Vous voyez le métier visé et la progression. Les informations judiciaires ne sont jamais visibles.</Note>
      <div className="col2">
        <form className="card form" onSubmit={save}>
          <h2>Observation après séance</h2>
          <Field label="Séance">
            <select value={sessionId} onChange={(e) => setSessionId(e.target.value)} required>
              <option value="">Choisir une séance…</option>
              {sessionsDone.map((x) => <option key={x.id} value={x.id} disabled={observed.has(x.id)}>{fmtDate(x.date, true)}{observed.has(x.id) ? ' (déjà renseignée)' : ''}</option>)}
            </select>
          </Field>
          <Field label="Compétences travaillées">
            <Chips multiple options={list} value={comps} onChange={setComps} />
          </Field>
          <Field label="Attitude">
            <Chips options={['Difficile', 'Correcte', 'Très bonne']} value={attitude} onChange={setAttitude} />
          </Field>
          <Field label="Observation (facultatif)">
            <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Quelques mots…" />
          </Field>
          <button className="btn primary" type="submit" disabled={!sessionId || comps.length === 0}>Enregistrer</button>
        </form>

        <Card title="Compétences">
          <Progress value={acquired / list.length} label={`${acquired} / ${list.length} acquises`} />
          <ul className="comp-list">
            {list.map((c) => {
              const st = compStatus(obs, c)
              return <li key={c}><span>{c}</span><Badge>{st}</Badge></li>
            })}
          </ul>
          <p className="small muted">Métier visé : {p.metier} · Parcours depuis le {fmtDate(p.depuis)}</p>
        </Card>
      </div>

      <Card title="Observations">
        <div className="timeline">
          {obs.map((o) => (
            <div className="timeline-item" key={o.id}>
              <span className="small muted">{fmtDate(o.date, true)}</span>
              <div className="chips static">{o.competences.map((c) => <span key={c} className="chip on">{c}</span>)}</div>
              <span className="small">Attitude : {o.attitude}</span>
              {o.note && <p>{o.note}</p>}
            </div>
          ))}
          {obs.length === 0 && <p className="empty">Aucune observation pour le moment.</p>}
        </div>
      </Card>
    </Page>
  )
}

export function Profil() {
  const { state, update, notify } = useStore()
  const me = state.artisans.find((a) => a.id === ARTISAN_ID)
  const [form, setForm] = useState(me)
  const [newSkill, setNewSkill] = useState('')
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))
  const toggleIn = (k, v) => set(k, form[k].includes(v) ? form[k].filter((x) => x !== v) : [...form[k], v])
  const filleuls = state.parcours.filter((p) => p.artisanId === ARTISAN_ID && p.stade === 'En cours').length

  const save = (e) => {
    e.preventDefault()
    update((s) => {
      const i = s.artisans.findIndex((a) => a.id === ARTISAN_ID)
      s.artisans[i] = form
    })
    notify('Profil enregistré')
  }

  const addSkill = () => {
    const v = newSkill.trim()
    if (v && !form.savoirFaire.includes(v)) set('savoirFaire', [...form.savoirFaire, v])
    setNewSkill('')
  }

  return (
    <Page title="Mon profil" subtitle={`Artisan validé depuis le ${fmtDate(me.depuis)} · ${filleuls} / ${me.filleulsMax} filleuls`}>
      <form className="form" onSubmit={save}>
        <div className="col2 even">
          <Card title="Métier et savoir-faire">
            <Field label="Nom"><input value={form.nom} onChange={(e) => set('nom', e.target.value)} /></Field>
            <Field label="Métier">
              <select value={form.metier} onChange={(e) => set('metier', e.target.value)}>{METIERS.map((m) => <option key={m}>{m}</option>)}</select>
            </Field>
            <Field label="Savoir-faire">
              <div className="chips">
                {form.savoirFaire.map((s) => <button type="button" key={s} className="chip on" onClick={() => set('savoirFaire', form.savoirFaire.filter((x) => x !== s))}>{s} ×</button>)}
              </div>
              <div className="row gap">
                <input value={newSkill} onChange={(e) => setNewSkill(e.target.value)} placeholder="Ajouter un savoir-faire" onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill() } }} />
                <button type="button" className="btn" onClick={addSkill}>Ajouter</button>
              </div>
            </Field>
          </Card>
          <Card title="Localisation et accueil">
            <div className="row gap wrap">
              <Field label="Ville"><input value={form.ville} onChange={(e) => set('ville', e.target.value)} /></Field>
              <Field label="Rayon de déplacement (km)"><input type="number" min="5" max="200" value={form.rayon} onChange={(e) => set('rayon', Number(e.target.value))} /></Field>
            </div>
            <Field label="Nombre de filleuls acceptés">
              <Chips options={['1', '2', '3']} value={String(form.filleulsMax)} onChange={(v) => set('filleulsMax', Number(v))} />
            </Field>
            <Field label="Ateliers possibles">
              {Object.entries(ATELIER_TYPES).map(([k, l]) => (
                <label className="check" key={k}><input type="checkbox" checked={form.ateliers.includes(k)} onChange={() => toggleIn('ateliers', k)} /> {l}</label>
              ))}
            </Field>
          </Card>
        </div>
        <Card title="Disponibilités indicatives">
          <p className="small muted">Elles aident le SPIP à vous proposer des dates. Ce n'est pas vous qui fixez les séances.</p>
          <div className="dispo-grid">
            <span />
            {CRENEAUX.map(([k, l]) => <span key={k} className="small muted">{l}</span>)}
            {JOURS.map(([j, jl]) => (
              <div className="dispo-row" key={j}>
                <span>{jl}</span>
                {CRENEAUX.map(([c]) => {
                  const key = `${j}-${c}`
                  const on = form.dispos.includes(key)
                  return <button type="button" key={key} className={`slot ${on ? 'on' : ''}`} aria-pressed={on} aria-label={`${jl} ${c}`} onClick={() => toggleIn('dispos', key)}>{on ? 'Disponible' : '—'}</button>
                })}
              </div>
            ))}
          </div>
        </Card>
        <div className="sticky-actions"><button className="btn primary" type="submit">Enregistrer le profil</button></div>
      </form>
    </Page>
  )
}

export function Integration() {
  const { state, update, notify } = useStore()
  const steps = state.integration
  const done = steps.filter((s) => s.done).length
  const [open, setOpen] = useState(steps.find((s) => !s.done)?.id)
  const [accept, setAccept] = useState(false)
  const [signature, setSignature] = useState('')

  const complete = (id) => {
    update((s) => {
      s.integration.find((x) => x.id === id).done = true
      if (id === 'charte') s.charte = { nom: signature, date: TODAY }
      log(s, 'artisan', 'Étape d’intégration terminée', s.integration.find((x) => x.id === id).titre)
    })
    const next = steps.find((s) => !s.done && s.id !== id)
    setOpen(next?.id)
    notify(id === 'charte' ? 'Charte signée' : 'Étape terminée')
  }

  return (
    <Page title="Parcours d'intégration" subtitle="À suivre avant votre première séance en autonomie.">
      <Card>
        <Progress value={done / steps.length} label={`${done} / ${steps.length} étapes`} />
      </Card>
      <div className="list">
        {steps.map((step, i) => {
          const locked = i > 0 && !steps[i - 1].done && !step.done
          const isOpen = open === step.id
          return (
            <section className={`card step ${step.done ? 'done' : ''}`} key={step.id}>
              <button type="button" className="step-head" onClick={() => !locked && setOpen(isOpen ? null : step.id)} disabled={locked} aria-expanded={isOpen}>
                <span className="step-num">{step.done ? '✓' : i + 1}</span>
                <span className="grow">
                  <strong>{step.titre}</strong>
                  <span className="small muted"> · {step.duree}</span>
                </span>
                <Badge tone={step.done ? 'success' : locked ? 'neutral' : 'warning'}>{step.done ? 'Terminé' : locked ? 'Verrouillé' : 'À faire'}</Badge>
              </button>
              {isOpen && (
                <div className="step-body">
                  <ul>{step.contenu.map((c) => <li key={c}>{c}</li>)}</ul>
                  {step.id === 'charte' && !step.done && (
                    <div className="form">
                      <label className="check"><input type="checkbox" checked={accept} onChange={(e) => setAccept(e.target.checked)} /> J'ai lu la charte et je m'engage à la respecter</label>
                      <Field label="Signature (nom complet)"><input value={signature} onChange={(e) => setSignature(e.target.value)} placeholder="Marc Lefèvre" /></Field>
                      <button className="btn primary" disabled={!accept || signature.trim().length < 3} onClick={() => complete('charte')}>Signer la charte</button>
                    </div>
                  )}
                  {step.id === 'charte' && step.done && state.charte && <p className="small muted">Signée par {state.charte.nom} le {fmtDate(state.charte.date)}.</p>}
                  {step.id !== 'charte' && !step.done && <button className="btn primary" onClick={() => complete(step.id)}>Marquer comme terminé</button>}
                </div>
              )}
            </section>
          )
        })}
      </div>
    </Page>
  )
}

export function Acces() {
  const { state, update, notify } = useStore()
  const { autorisations, demande } = state.acces
  const missing = demande.documents.filter((d) => d.statut === 'à fournir').length

  const send = (id, file) => {
    if (!file) return
    update((s) => {
      const d = s.acces.demande.documents.find((x) => x.id === id)
      d.statut = 'envoyé'
      d.fichier = file.name
      if (s.acces.demande.documents.every((x) => x.statut !== 'à fournir') && s.acces.demande.etape < 2) s.acces.demande.etape = 2
      log(s, 'artisan', 'Document envoyé', d.nom)
    })
    notify('Document envoyé (démo : le fichier reste sur votre appareil)')
  }

  const advance = () => update((s) => {
    if (s.acces.demande.etape < ACCES_ETAPES.length) s.acces.demande.etape += 1
  })

  return (
    <Page title="Démarches d'accès" subtitle="Autorisations d'entrer dans les établissements pénitentiaires.">
      <Card title="Autorisations en cours de validité">
        <Table columns={[
          { label: 'Établissement', key: 'etab' },
          { label: 'Statut', render: (r) => <Badge tone="success">{r.statut}</Badge> },
          { label: 'Délivrée le', render: (r) => fmtDate(r.date) },
          { label: "Valable jusqu'au", render: (r) => fmtDate(r.valide) },
        ]} rows={autorisations.map((a) => ({ ...a, id: a.etab }))} />
      </Card>
      <div className="col2">
        <Card title={`Nouvelle demande — ${demande.etab}`} actions={<button className="btn small ghost" onClick={advance}>Simuler l'avancement</button>}>
          <ol className="stepper">
            {ACCES_ETAPES.map((e, i) => (
              <li key={e} className={i < demande.etape ? 'done' : i === demande.etape ? 'current' : ''}>
                <span className="dot">{i < demande.etape ? '✓' : i + 1}</span>
                <span>{e}</span>
              </li>
            ))}
          </ol>
          {demande.etape >= ACCES_ETAPES.length && <Note tone="success">Accès autorisé. Le SPIP peut maintenant vous proposer des séances dans cet établissement.</Note>}
        </Card>
        <Card title="Documents à fournir">
          {missing > 0 ? <Note tone="warning">{missing} document(s) manquant(s)</Note> : <Note tone="success">Dossier complet</Note>}
          <ul className="doc-list">
            {demande.documents.map((d) => (
              <li key={d.id}>
                <div className="grow">
                  <span>{d.nom}</span>
                  {d.fichier && <div className="small muted">{d.fichier}</div>}
                </div>
                <Badge>{d.statut}</Badge>
                {d.statut === 'à fournir' && (
                  <label className="btn small">
                    Envoyer
                    <input type="file" hidden onChange={(e) => send(d.id, e.target.files[0])} />
                  </label>
                )}
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </Page>
  )
}

export function Contrepartie() {
  const { state, update, notify } = useStore()
  const me = state.artisans.find((a) => a.id === ARTISAN_ID)
  const valid = state.heures.filter((h) => h.statut === 'validée').reduce((n, h) => n + h.duree, 0)
  const pending = state.heures.filter((h) => h.statut === 'en attente').reduce((n, h) => n + h.duree, 0)
  const [form, setForm] = useState({ date: TODAY, duree: 2, libelle: '' })

  const declare = (e) => {
    e.preventDefault()
    update((s) => {
      s.heures.unshift({ id: uid(), ...form, duree: Number(form.duree), libelle: form.libelle || 'Séance', statut: 'en attente' })
      log(s, 'artisan', 'Heures déclarées', `${form.duree} h — ${fmtDate(form.date)}`)
    })
    setForm({ date: TODAY, duree: 2, libelle: '' })
    notify('Heures déclarées, en attente de validation')
  }

  const download = (t) => downloadFile(`${t.titre}.txt`, `${t.titre}\n\nNous attestons que Marc Lefèvre, artisan menuisier, a accompagné bénévolement des personnes placées sous main de justice dans le cadre du programme PRAM.\n\nDocument de démonstration — sans valeur.\nÉmis le ${fmtDate(t.date)}.`)

  return (
    <Page title="Contrepartie" subtitle="Vos heures, votre défraiement ou vos attestations, et votre label.">
      <div className="kpis">
        <Stat label="Heures validées" value={`${valid} h`} />
        <Stat label="En attente de validation" value={`${pending} h`} />
      </div>
      <Card title="Label « Artisan engagé »">
        <p>Attribué le {fmtDate(me.depuis)}, à la validation de votre profil par la plateforme. Vous pouvez le mentionner sur vos devis et votre site.</p>
      </Card>
      <div className="col2">
        <Card title="Heures déclarées">
          <Table columns={[
            { label: 'Date', render: (h) => fmtDate(h.date) },
            { label: 'Libellé', key: 'libelle' },
            { label: 'Durée', render: (h) => `${h.duree} h` },
            { label: 'Statut', render: (h) => <Badge>{h.statut}</Badge> },
          ]} rows={state.heures} />
        </Card>
        <div className="stack">
          <form className="card form" onSubmit={declare}>
            <h2>Déclarer des heures</h2>
            <Field label="Date"><input type="date" value={form.date} max={TODAY} onChange={(e) => setForm({ ...form, date: e.target.value })} required /></Field>
            <Field label="Durée (h)"><input type="number" min="0.5" step="0.5" value={form.duree} onChange={(e) => setForm({ ...form, duree: e.target.value })} required /></Field>
            <Field label="Libellé"><input value={form.libelle} onChange={(e) => setForm({ ...form, libelle: e.target.value })} placeholder="Ex. : séance avec Julien Moreau" /></Field>
            <button className="btn primary" type="submit">Déclarer</button>
          </form>
          <Card title="Mode de contrepartie">
            {[['defraiement', 'Défraiement (barème de la plateforme)'], ['attestation', 'Attestation de bénévolat (sans rémunération)']].map(([k, l]) => (
              <label className="check" key={k}><input type="radio" name="mode" checked={state.contrepartieMode === k} onChange={() => update((s) => { s.contrepartieMode = k })} /> {l}</label>
            ))}
          </Card>
          <Card title="Attestations">
            <ul className="doc-list">
              {state.attestations.map((t) => (
                <li key={t.id}><span className="grow">{t.titre}</span><button className="btn small" onClick={() => download(t)}>Télécharger</button></li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </Page>
  )
}

export const artisanBadges = {
  agenda: (s) => s.sessions.filter((x) => x.artisanId === ARTISAN_ID && x.statut === 'proposée').length,
  acces: (s) => s.acces.demande.documents.filter((d) => d.statut === 'à fournir').length,
}

