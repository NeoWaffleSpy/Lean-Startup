import { APP_NAME } from '../data'

const SPACES = [
  ['artisan', 'Artisan ou entreprise', 'Marc, menuisier', ['Profil et disponibilités', 'Parcours d’intégration et charte', 'Démarches d’accès', 'Agenda : dates proposées par le SPIP', 'Carnet de progression', 'Heures, attestations et label']],
  ['spip', 'SPIP et établissement', 'Mme Laurent, conseillère', ['Annuaire des artisans', 'Demandes de parcours', 'Tableau de bord et alertes', 'Planification des séances', 'Passage de relais à la sortie', 'Gestion des ateliers']],
  ['personne', 'Personne accompagnée', 'Samir, sorti en novembre', ['Livret imprimable en détention', 'Version tablette (à terme)', 'Compte personnel après la sortie', 'Portfolio pour les employeurs']],
  ['plateforme', 'Équipe de la plateforme', 'Back-office', ['Validation des artisans', 'Contrôle qualité et litiges', 'Statistiques d’impact', 'Rapports exportables']],
]

const STEPS = [
  ['Demande', 'Le SPIP décrit un projet avec le strict nécessaire : nom, prénom, métier visé, motivation, date de sortie.'],
  ['Mise en relation', 'Un artisan validé par la plateforme, proche de l’établissement, accepte de devenir parrain.'],
  ['Séances', 'Le SPIP fixe les dates avec l’artisan. Après chaque séance, l’artisan note la progression en quelques clics.'],
  ['Sortie', 'Avec l’accord de la personne, le dossier est transmis au milieu ouvert ou à France Travail. Elle garde son parcours et son portfolio.'],
]

export default function Home() {
  return (
    <div className="home">
      <section className="hero">
        <span className="badge info">Démonstrateur · données fictives</span>
        <h1>Des artisans pour transmettre un métier en détention, et préparer la sortie.</h1>
        <p className="lead">{APP_NAME} relie artisans, SPIP et personnes détenues autour d’un parcours d’apprentissage, du premier atelier jusqu’à l’emploi.</p>
        <div className="row gap wrap">
          <a className="btn primary lg" href="#/artisan">Essayer l’espace artisan</a>
          <a className="btn lg" href="#/spip">Essayer l’espace SPIP</a>
        </div>
      </section>

      <section>
        <h2>Choisissez un espace</h2>
        <div className="cards-grid wide">
          {SPACES.map(([k, title, persona, features]) => (
            <a className="card space-card" href={`#/${k}`} key={k}>
              <strong>{title}</strong>
              <span className="small muted">Connecté en tant que : {persona}</span>
              <ul>{features.map((f) => <li key={f}>{f}</li>)}</ul>
              <span className="link">Entrer →</span>
            </a>
          ))}
        </div>
      </section>

      <section>
        <h2>Comment ça marche</h2>
        <ol className="how">
          {STEPS.map(([t, d], i) => (
            <li key={t} className="card"><span className="step-num">{i + 1}</span><strong>{t}</strong><p className="small">{d}</p></li>
          ))}
        </ol>
      </section>

      <section>
        <h2>Un socle de confiance</h2>
        <div className="cards-grid wide">
          <a className="card space-card" href="#/spip/droits"><strong>Droits d’accès stricts</strong><span className="small">Chacun ne voit que ce qui le concerne. Un artisan ne voit jamais le motif de condamnation.</span></a>
          <a className="card space-card" href="#/personne/consentement"><strong>Données sensibles</strong><span className="small">Minimisation, consentement, journal des accès, hébergement en France ou dans l’UE (RGPD, article 10).</span></a>
          <a className="card space-card" href="#/artisan/messagerie"><strong>Messagerie interne</strong><span className="small">Entre SPIP, artisans et équipe, plutôt que des e-mails ou des SMS.</span></a>
          <div className="card space-card"><strong>Pensé pour le mobile</strong><span className="small">Les artisans l’utilisent surtout sur leur téléphone, entre deux chantiers.</span></div>
        </div>
      </section>

      <footer className="home-foot small muted">
        Preuve de concept sans serveur : toutes les données sont fictives et restent dans votre navigateur. Le bouton « Réinitialiser » remet la démo à zéro.
      </footer>
    </div>
  )
}
