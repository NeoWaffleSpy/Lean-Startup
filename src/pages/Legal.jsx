import { useState } from 'react'
import './landing.css'
import { APP_NAME } from '../data'
import { Mark } from '../Logo'
import { isStandalone } from '../pwa.jsx'

function Shell({ title, children }) {
  return (
    <div className="landing l-login-page">
      <main className="l-login l-legal">
        <a className="l-legal-mark" href="#/" aria-label="Retour"><Mark /></a>
        <h1 className="l-login-title">{title}</h1>
        {children}
        <a className="l-login-back" href="#/">{isStandalone() ? '← Retour à la connexion' : '← Retour à l’accueil'}</a>
      </main>
    </div>
  )
}

export function MentionsLegales() {
  return (
    <Shell title="Mentions légales">
      <section>
        <h2>Éditeur du site</h2>
        <p>{APP_NAME} — Programme de Réinsertion par l’Artisanat et les Métiers.<br />Projet étudiant réalisé dans le cadre d’un cours de Lean Startup.<br />Raison sociale, adresse et numéro SIRET : à compléter lors de la création de la structure.</p>
      </section>
      <section>
        <h2>Directeur de la publication</h2>
        <p>À compléter.</p>
      </section>
      <section>
        <h2>Hébergement</h2>
        <p>GitHub Pages, service fourni par GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis.</p>
      </section>
      <section>
        <h2>Propriété intellectuelle</h2>
        <p>Les textes, le logo, les illustrations et les photos de l’équipe sont la propriété de l’équipe {APP_NAME}. Toute reproduction sans autorisation est interdite.</p>
        <p>Les autres photographies utilisées sur le site proviennent de banques d’images libres de droits. Elles restent la propriété de leurs auteurs respectifs et sont utilisées conformément à leur licence.</p>
      </section>
      <section>
        <h2>Données personnelles</h2>
        <p>Ce site est un démonstrateur : aucune donnée personnelle n’est collectée ni transmise à un serveur. Les informations saisies restent dans votre navigateur et peuvent être effacées à tout moment.</p>
        <p>Dans sa version finale, {APP_NAME} traitera des données conformément au RGPD et à la loi Informatique et Libertés. Vous disposerez d’un droit d’accès, de rectification, d’effacement et d’opposition, exerçable via la page <a href="#/contact">Contact</a>.</p>
      </section>
      <section>
        <h2>Cookies</h2>
        <p>Le site n’utilise aucun cookie de mesure d’audience ni de publicité.</p>
      </section>
    </Shell>
  )
}

export function Contact() {
  const [form, setForm] = useState({ nom: '', email: '', profil: 'Artisan', message: '', accord: false })
  const [sent, setSent] = useState(false)
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  if (sent) {
    return (
      <Shell title="Merci !">
        <p className="l-login-note">Votre message a bien été pris en compte. L’équipe {APP_NAME} vous répondra à l’adresse {form.email}.</p>
      </Shell>
    )
  }

  return (
    <Shell title="Contact">
      <p className="l-login-note">Une question, envie de devenir artisan mentor ou de faire entrer {APP_NAME} dans votre établissement ? Écrivez-nous.</p>
      <form className="l-form" onSubmit={(e) => { e.preventDefault(); setSent(true) }}>
        <label>Nom et prénom<input required value={form.nom} onChange={set('nom')} autoComplete="name" /></label>
        <label>E-mail<input required type="email" value={form.email} onChange={set('email')} autoComplete="email" /></label>
        <label>Vous êtes
          <select value={form.profil} onChange={set('profil')}>
            <option>Artisan</option>
            <option>Conseiller ou personnel pénitentiaire</option>
            <option>Personne accompagnée ou proche</option>
            <option>Partenaire ou financeur</option>
            <option>Autre</option>
          </select>
        </label>
        <label>Message<textarea required rows={5} value={form.message} onChange={set('message')} /></label>
        <label className="l-form-check"><input type="checkbox" required checked={form.accord} onChange={set('accord')} /> J’accepte que mes informations soient utilisées pour répondre à ma demande.</label>
        <button type="submit" className="l-form-submit">Envoyer</button>
      </form>
    </Shell>
  )
}
