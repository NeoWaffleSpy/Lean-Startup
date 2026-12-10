import './landing.css'
import { Logo, Mark, ROLE_COLORS } from '../Logo'
import { isStandalone, InstallApp } from '../pwa.jsx'

const CHOICES = [
  ['artisan', 'Artisan', 'Agenda des séances, carnet de progression, profil.'],
  ['spip', 'Organisation interne', 'Parcours, demandes de mentorat, planification et administration.'],
  ['personne', 'Personne accompagnée', 'Mon parcours, portfolio, consentements.'],
]

export default function Connexion() {
  const app = isStandalone()
  return (
    <div className="landing l-login-page">
      {!app && <a className="l-logo" href="#/" aria-label="Retour à l’accueil"><Mark /></a>}
      <main className="l-login">
        <div className="l-login-logo"><Logo /></div>
        <h1 className="l-login-title">Se connecter</h1>
        <p className="l-login-note">Démonstrateur : aucun mot de passe, choisissez l’espace à découvrir.</p>
        <ul className="l-login-list">
          {CHOICES.map(([key, label, text]) => (
            <li key={key}>
              <a href={`#/${key}`} style={{ '--c': ROLE_COLORS[key] }}>
                <span className="l-login-swatch" aria-hidden="true" />
                <span className="l-login-text">
                  <strong>Se connecter comme {label}</strong>
                  <span>{text}</span>
                </span>
                <span className="l-login-arrow" aria-hidden="true">→</span>
              </a>
            </li>
          ))}
        </ul>
        {app ? <a className="l-login-back" href="#/mentions-legales">Mentions légales</a> : <a className="l-login-back" href="#/">← Retour à l’accueil</a>}
        <InstallApp />
      </main>
    </div>
  )
}
