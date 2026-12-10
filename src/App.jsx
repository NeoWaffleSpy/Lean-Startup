import { Fragment, useState } from 'react'
import { useRoute, go } from './router'
import { useStore } from './store'
import { APP_NAME } from './data'
import Landing from './pages/Landing'
import Connexion from './pages/Connexion'
import { Mark, ROLE_COLORS } from './Logo'
import { Agenda, Annulation, Carnet, Profil, Integration, Contrepartie, artisanBadges } from './pages/artisan'
import { Tableau, Demandes, Annuaire, Planification, Alertes, Relais, Ateliers, spipBadges } from './pages/spip'
import { Compte, Portfolio, Livret, Tablette } from './pages/personne'
import { BackOffice, Stats, Rapports, plateformeBadges } from './pages/plateforme'
import { Messagerie, Droits, Journal } from './pages/socle'

const item = (key, label, component, badge, group) => ({ key, label, component, badge, group })
const ADMIN = 'Administration'

export const ROLES = {
  artisan: {
    label: 'Artisan', persona: 'Marc Lefèvre · menuisier',
    items: [
      item('agenda', 'Agenda', Agenda, artisanBadges.agenda),
      item('carnet', 'Carnet', Carnet),
      item('messagerie', 'Messagerie', Messagerie),
      item('profil', 'Profil', Profil),
      item('integration', 'Intégration', Integration),
      item('contrepartie', 'Contrepartie', Contrepartie),
      item('droits', "Droits d'accès", Droits),
    ],
    hidden: [item('annulation', 'Annulation', Annulation)],
  },
  spip: {
    label: 'Organisation interne', persona: 'Mme Laurent · CD de Valmont',
    notifications: item('alertes', 'Notifications', Alertes, spipBadges.alertes),
    items: [
      item('tableau', 'Tableau de bord', Tableau),
      item('planification', 'Planification des séances', Planification),
      item('messagerie', 'Messagerie', Messagerie),
      item('demandes', 'Demandes de mentorat', Demandes, spipBadges.demandes),
      item('annuaire', 'Annuaire', Annuaire),
      item('relais', 'Passage de relais', Relais),
      item('ateliers', 'Ateliers', Ateliers),
      item('journal', 'Consentements et journal', Journal),
      item('droits', "Droits d'accès", Droits),
      item('backoffice', 'Back-office', BackOffice, plateformeBadges.backoffice, ADMIN),
      item('stats', 'Statistiques', Stats, undefined, ADMIN),
      item('rapports', 'Rapports', Rapports, undefined, ADMIN),
    ],
  },
  personne: {
    label: 'Personne accompagnée', persona: 'Samir · parcours couture',
    items: [
      item('compte', 'Mon parcours', Compte),
      item('portfolio', 'Portfolio', Portfolio),
      item('messagerie', 'Messagerie', Messagerie),
      item('consentement', 'Consentements', Journal),
      item('livret', 'Livret (détention)', Livret),
      item('tablette', 'Tablette (à terme)', Tablette),
      item('droits', "Droits d'accès", Droits),
    ],
  },
}

function NavItems({ items, render }) {
  return items.map((i, n) => (
    <Fragment key={i.key}>
      {i.group && i.group !== items[n - 1]?.group && <span className="small muted nav-title nav-group">{i.group}</span>}
      {render(i)}
    </Fragment>
  ))
}

function Count({ fn }) {
  const { state } = useStore()
  const n = fn ? fn(state) : 0
  return n > 0 ? <span className="count">{n}</span> : null
}

function Topbar({ roleKey, current }) {
  const { reset } = useStore()
  const role = ROLES[roleKey]
  const notif = role?.notifications
  return (
    <header className={`topbar ${role ? 'in-role' : ''}`}>
      <a className="brand" href="#/"><Mark className="brand-mark" mono={ROLE_COLORS[roleKey] || '#9a1449'} />{APP_NAME}<span className="tag">POC</span></a>
      <div className="topbar-right">
        {role && <span className="persona small muted">{role.persona}</span>}
        {notif && (
          <a className={`notif-btn ${current === notif.key ? 'active' : ''}`} href={`#/${roleKey}/${notif.key}`} aria-label={notif.label} title={notif.label}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15z" /><path d="M10 20.5a2 2 0 0 0 4 0" /></svg>
            <Count fn={notif.badge} />
          </a>
        )}
        <select value={roleKey || ''} onChange={(e) => go(`/${e.target.value}`)} aria-label="Changer d'espace">
          <option value="">Accueil</option>
          {Object.entries(ROLES).map(([k, r]) => <option key={k} value={k}>{r.label}</option>)}
        </select>
        <button className="btn small ghost reset-btn" onClick={() => { if (window.confirm('Remettre la démo à zéro ?')) reset() }}>Réinitialiser</button>
      </div>
    </header>
  )
}

export default function App() {
  const [roleKey, page, ...params] = useRoute()
  const [drawer, setDrawer] = useState(false)
  const { reset } = useStore()
  const role = ROLES[roleKey]

  if (roleKey === 'connexion') return <Connexion />

  if (!role) {
    return <Landing />
  }

  const entry = [...role.items, ...(role.hidden || []), ...(role.notifications ? [role.notifications] : [])].find((i) => i.key === page) || role.items[0]
  const current = entry.key === 'annulation' ? 'agenda' : entry.key
  const Comp = entry.component
  const tabs = role.items.slice(0, 4)
  const link = (i) => `#/${roleKey}/${i.key}`

  return (
    <div className={`app theme-${roleKey}`}>
      <Topbar roleKey={roleKey} current={current} />
      <div className="shell">
        <nav className="sidebar" aria-label="Navigation">
          <span className="small muted nav-title">{role.label}</span>
          <NavItems items={role.items} render={(i) => <a href={link(i)} className={i.key === current ? 'active' : ''}>{i.label}<Count fn={i.badge} /></a>} />
          <p className="small muted sidebar-note">Démonstrateur : données fictives enregistrées dans votre navigateur.</p>
        </nav>
        <main className="main">
          <Comp key={`${roleKey}/${entry.key}/${params.join('/')}`} role={roleKey} params={params} />
        </main>
      </div>
      <nav className="tabbar" aria-label="Navigation mobile">
        {tabs.map((i) => (
          <a key={i.key} href={link(i)} className={i.key === current ? 'active' : ''}><span>{i.label}</span><Count fn={i.badge} /></a>
        ))}
        <button type="button" className={role.items.slice(4).some((t) => t.key === current) ? 'active' : ''} onClick={() => setDrawer(true)}><span>Plus</span></button>
      </nav>
      {drawer && (
        <div className="drawer-backdrop" onClick={() => setDrawer(false)}>
          <nav className="drawer" onClick={(e) => e.stopPropagation()} aria-label="Toutes les rubriques">
            <div className="row between"><strong>{role.label}</strong><button className="btn small ghost" onClick={() => setDrawer(false)}>Fermer</button></div>
            <NavItems items={role.items} render={(i) => <a href={link(i)} className={i.key === current ? 'active' : ''} onClick={() => setDrawer(false)}>{i.label}<Count fn={i.badge} /></a>} />
            <a href="#/" onClick={() => setDrawer(false)}>← Accueil</a>
            <button type="button" className="btn small ghost drawer-reset" onClick={() => { if (window.confirm('Remettre la démo à zéro ?')) { reset(); setDrawer(false) } }}>Réinitialiser la démo</button>
          </nav>
        </div>
      )}
    </div>
  )
}
