import { useEffect, useRef, useState } from 'react'
import './landing.css'
import { useStore } from '../store'
import { APP_NAME } from '../data'
import { Logo, Mark, COLORS } from '../Logo'
import humains from '../assets/humains.png'
import manifeste from '../assets/manifeste.jpg'
import artisans from '../assets/artisans.jpg'
import organisation from '../assets/organisation.jpg'
import personnes from '../assets/personnes.jpg'
import equipe1 from '../assets/equipe1.jpg'
import equipe2 from '../assets/equipe2.jpg'
import equipe3 from '../assets/equipe3.jpg'
import equipe4 from '../assets/equipe4.jpg'
import equipe5 from '../assets/equipe5.webp'

const clamp = (v) => Math.max(0, Math.min(1, v))

function useScrollProgress(ref, { pin = false, steps = 0 } = {}) {
  const [step, setStep] = useState(0)
  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const el = ref.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight
      const p = pin ? clamp(-r.top / Math.max(1, r.height - vh)) : clamp((vh - r.top) / (r.height + vh))
      el.style.setProperty('--p', p.toFixed(4))
      if (steps) setStep(Math.min(steps - 1, Math.floor(p * steps)))
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [ref, pin, steps])
  return step
}

const BRAKE_MS = 0
const INPUT_WINDOW_MS = 250

function useScrollBrakes(rootRef) {
  useEffect(() => {
    const sections = [...rootRef.current.querySelectorAll('[data-brake]')]
    let lastY = window.scrollY
    let lastInput = 0
    let lockUntil = 0
    let lockY = 0

    const onInput = (e) => {
      lastInput = performance.now()
      if (lastInput < lockUntil && e.cancelable) e.preventDefault()
    }

    const onScroll = () => {
      const y = window.scrollY
      const now = performance.now()
      if (now < lockUntil) {
        if (Math.abs(y - lockY) > 1) window.scrollTo(0, lockY)
        lastY = lockY
        return
      }
      if (y > lastY && now - lastInput < INPUT_WINDOW_MS) {
        for (const s of sections) {
          const top = Math.round(s.getBoundingClientRect().top + y)
          if (lastY < top - 1 && y > top + 1) {
            lockY = top
            lockUntil = now + BRAKE_MS
            window.scrollTo(0, top)
            lastY = top
            return
          }
        }
      }
      lastY = y
    }

    window.addEventListener('wheel', onInput, { passive: false })
    window.addEventListener('touchmove', onInput, { passive: false })
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('wheel', onInput)
      window.removeEventListener('touchmove', onInput)
      window.removeEventListener('scroll', onScroll)
    }
  }, [rootRef])
}

const TINTS = [COLORS.vert, COLORS.bleu, COLORS.orange, COLORS.rose, COLORS.bordeau].map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)))

function scrollTint(p) {
  const t = Math.max(0, Math.min(1, p)) * (TINTS.length - 1)
  const i = Math.min(TINTS.length - 2, Math.floor(t))
  const f = t - i
  const c = TINTS[i].map((v, k) => Math.round(v + (TINTS[i + 1][k] - v) * f))
  return `rgb(${c.join(', ')})`
}

const scrollToId = (id) => (e) => {
  e.preventDefault()
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function Words({ text }) {
  const words = text.split(/(\*\*[^*]+\*\*)/).flatMap((chunk) => {
    const bold = chunk.startsWith('**')
    return chunk.replace(/\*\*/g, '').replace(/\n/g, ' \n ').split(' ').filter(Boolean).map((w) => [w, bold])
  })
  return (
    <span className="l-words" style={{ '--n': words.length }}>
      {words.map(([w, bold], i) => (w === '\n'
        ? <span key={i} className="l-break" aria-hidden="true" />
        : <span key={i} className={bold ? 'w b' : 'w'} style={{ '--i': i }}>{w} </span>
      ))}
    </span>
  )
}

function Count({ to, suffix = '' }) {
  const ref = useRef(null)
  const [v, setV] = useState(0)
  useEffect(() => {
    const el = ref.current
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      io.disconnect()
      if (reduce) return setV(to)
      const start = performance.now()
      const tick = (t) => {
        const k = Math.min(1, (t - start) / 1400)
        setV(Math.round(to * (1 - Math.pow(1 - k, 3))))
        if (k < 1) raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    }, { threshold: 0.6 })
    io.observe(el)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [to])
  return <span ref={ref}>{v}{suffix}</span>
}

const STEP_COLORS = [[COLORS.bleu, '#1e211f'], [COLORS.vert, '#1e211f'], [COLORS.orange, '#1e211f'], [COLORS.bordeau, '#fbf7f2']]

const STEPS = [
  ['La demande', 'L’organisation interne décrit le projet de la personne avec le strict nécessaire : nom, prénom, métier visé, motivation, date de sortie. Rien d’autre.'],
  ['La mise en relation', 'Un artisan validé par la plateforme, proche de l’établissement, accepte de devenir parrain. L’organisation interne valide le parcours.'],
  ['Les séances', 'L’organisation interne fixe les dates avec l’artisan. À l’atelier, on apprend en faisant ; après chaque séance, l’artisan note les progrès en quelques clics.'],
  ['La sortie', 'Avec l’accord de la personne en réinsertion, le dossier passe au milieu ouvert ou à France Travail. Elle garde son parcours, ses attestations et son portfolio.'],
]

const PHOTOS = { artisan: artisans, spip: organisation, personne: personnes }

const ACTORS = [
  ['artisan', 'Les artisans', 'Menuisiers, couturières, boulangers… Ils transmettent leur métier, à leur rythme, entre deux chantiers.'],
  ['spip', 'L’organisation interne', 'Conseillers et établissements construisent les parcours, fixent les séances et préparent la sortie.'],
  ['personne', 'Les personnes accompagnées', 'Elles apprennent un métier, gardent la trace de leurs progrès et repartent avec un portfolio.'],
]

const PROMISES = [
  'Chacun ne voit **que ce qui le concerne.** Un artisan ne voit jamais le motif de condamnation.',
  'Aucune donnée **non pertinente** n’est stockée : ni adresse, ni numéro d’écrou, ni situation pénale.',
  'Le **consentement de la personne** avant chaque partage, et chaque consultation tracée.',
  'Des données **hébergées en France** ou dans l’Union européenne.',
  'Pensé pour **le téléphone,** parce que les artisans l’utilisent entre deux chantiers.',
]

const NAV = [['transmettre', 'Transmettre'], ['ensemble', 'Ensemble'], ['confiance', 'En confiance'], ['equipe', 'L’équipe']]

const TEAM = [
  ['Direction artistique', [
    ['Elisa RIGAULT-FELIZ', 'Directrice artistique', equipe1],
    ['Manon COLELLA', 'Graphiste Designer', equipe5],
  ]],
  ['Marketing digital', [
    ['Charlene TYACK', 'Responsable des relations artisanales', equipe2],
    ['Lea BERTIERI', 'Responsable communication et marketing', equipe4],
  ]],
  ['Technologie', [
    ['Nathan CABA', 'Lead développeur fullstack', equipe3],
  ]],
]

export default function Landing() {
  const { reset } = useStore()
  const root = useRef(null)
  const hero = useRef(null)
  const manifesto = useRef(null)
  const steps = useRef(null)
  const promises = useRef(null)
  const [tone, setTone] = useState('cream')
  const [active, setActive] = useState('')
  const [pastHero, setPastHero] = useState(false)
  useScrollProgress(hero)
  useScrollProgress(manifesto, { pin: true })
  const step = useScrollProgress(steps, { pin: true, steps: STEPS.length })
  const promise = useScrollProgress(promises, { pin: true, steps: PROMISES.length })
  useScrollBrakes(root)

  useEffect(() => {
    const el = root.current
    let raf = 0
    const onScroll = () => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        el.style.setProperty('--scroll', String(window.scrollY))
        el.style.setProperty('--float-color', scrollTint(window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight)))
        setPastHero(window.scrollY > hero.current.offsetHeight * 0.9)
      })
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })

    const toneIo = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return
        setTone(e.target.dataset.tone)
        setActive(e.target.id || '')
      })
    }, { rootMargin: '-50% 0px -50% 0px' })
    el.querySelectorAll('[data-tone]').forEach((s) => toneIo.observe(s))

    const revealIo = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in')
          revealIo.unobserve(e.target)
        }
      })
    }, { threshold: 0.15 })
    el.querySelectorAll('[data-reveal]').forEach((s) => revealIo.observe(s))

    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
      toneIo.disconnect()
      revealIo.disconnect()
    }
  }, [])

  return (
    <div className={`landing tone-${tone}`} ref={root}>
      <header className="l-header">
        <a className={`l-logo ${pastHero ? 'show' : ''}`} tabIndex={pastHero ? undefined : -1} href="#/" onClick={scrollToId('top')} aria-label={`${APP_NAME}, retour en haut`}>
          <Mark />
        </a>
        <nav className="l-nav" aria-label="Sections">
          <ul>
            {NAV.map(([id, label]) => (
              <li key={id}><a href="#/" onClick={scrollToId(id)} className={active === id ? 'active' : ''}>{label}</a></li>
            ))}
          </ul>
        </nav>
        <a className="l-cta-top" href="#/connexion">Se connecter</a>
      </header>

      <div className="l-float" aria-hidden="true">
        <Mark mono="currentColor" />
      </div>

      <main>
        <section className="l-hero" id="top" data-tone="cream" ref={hero}>
          <h1 className="sr-only">{APP_NAME}, des artisans pour transmettre un métier en détention et préparer la sortie</h1>
          <div className="l-hero-shape">
            <div className="l-hero-left">
              <div className="l-hero-logo" aria-hidden="true"><Logo title="" /></div>
              <div className="l-hero-text">
                <p className="l-hero-welcome">Bienvenue</p>
                <p className="l-hero-lead">Parce qu’un savoir-faire ouvre des portes que les murs referment.</p>
                <div className="l-hero-art"><img src={humains} alt="" /></div>
              </div>
            </div>
          </div>
        </section>

        <section data-brake className="l-manifesto" id="manifeste" data-tone="cream" ref={manifesto}>
          <div className="l-sticky">
            <p className="l-manifesto-text">
              <Words text={`**${APP_NAME}** est une plateforme qui centralise les dispositifs de **réinsertion professionnelle** des personnes détenues, sans les remplacer.\n Elle met en relation les **conseillers SPIP** avec des **artisans de métiers en tension,** prêts à **s’engager** comme mentors. Ensemble, ils orientent la personne vers les **formations** existantes, organisent des immersions et **préparent son embauche.**`} />
            </p>
            <img className="l-manifesto-img" src={manifeste} alt="Deux artisans penchés ensemble sur un ouvrage en atelier" />
          </div>
        </section>

        <section className="l-bridge" data-tone="sage">
          <p className="l-big" data-reveal>Entre l’atelier et la sortie,<br />nous avons choisi de bâtir un pont.</p>
        </section>

        <section data-brake className="l-steps" id="transmettre" data-tone="sage" ref={steps}>
          <div className="l-sticky l-steps-inner">
            <header className="l-section-head">
              <h2 className="l-display">Réunir</h2>
              <p>Quatre étapes, de la première demande au premier emploi. L’artisan transmet, l’organisation interne planifie, la personne garde tout ce qu’elle a appris.</p>
            </header>
            <ol className="l-cards">
              {STEPS.map(([title, text], i) => (
                <li key={title} className={`l-card ${i === step ? 'open' : ''} ${i < step ? 'past' : ''}`} style={{ '--c': STEP_COLORS[i][0], '--fg': STEP_COLORS[i][1] }}>
                  <div className="l-card-head">
                    <span className="l-icon"><Mark mono="currentColor" /></span>
                    <h3>{title}</h3>
                    <span className="l-card-num">0{i + 1}</span>
                  </div>
                  <div className="l-card-body"><p>{text}</p></div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section data-brake className="l-team" id="ensemble" data-tone="clay">
          <header className="l-section-head" data-reveal>
            <h2 className="l-display">Ensemble</h2>
            <p>{APP_NAME}, c’est d’abord des gens qui se font confiance. <strong>Des artisans engagés,</strong> des conseillers qui connaissent le terrain, et des personnes qui préparent leur avenir. <strong>Chacun a son espace,</strong> pensé pour son quotidien.</p>
          </header>
          <div className="l-actors">
            {ACTORS.map(([kind, title, text], i) => (
              <div key={kind} className="l-actor" data-reveal style={{ '--d': `${i * 110}ms` }}>
                <div className="l-actor-visual"><img className="l-actor-photo" src={PHOTOS[kind]} alt="" /></div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </section>

        <section data-brake className="l-promises" id="confiance" data-tone="sand" ref={promises}>
          <div className="l-sticky l-promises-inner">
            <p className="l-kicker">S’engager avec {APP_NAME}, c’est…</p>
            <div className="l-promise-stage">
              {PROMISES.map((t, i) => (
                <p key={t} className={`l-promise ${i === promise ? 'on' : ''} ${i < promise ? 'gone' : ''}`}>
                  {t.split(/(\*\*[^*]+\*\*)/).map((c, j) => (c.startsWith('**') ? <strong key={j}>{c.replace(/\*\*/g, '')}</strong> : c))}
                </p>
              ))}
            </div>
            <div className="l-dots" aria-hidden="true">
              {PROMISES.map((t, i) => <span key={t} className={i === promise ? 'on' : ''} />)}
            </div>
          </div>
        </section>

        <section data-brake className="l-numbers" data-tone="cream">
          <header className="l-section-head" data-reveal>
            <h2 className="l-display">Ce qui compte</h2>
            <p>Des parcours qui vont au bout, des compétences reconnues, un emploi à la sortie. <em>Chiffres fictifs du démonstrateur.</em></p>
          </header>
          <div className="l-stats">
            {[[48, '', 'parcours lancés'], [12, '', 'certifications obtenues'], [61, ' %', 'en emploi six mois après la sortie'], [9, '', 'artisans engagés']].map(([n, s, label], i) => (
              <div key={label} className="l-stat" data-reveal style={{ '--d': `${i * 90}ms` }}>
                <strong><Count to={n} suffix={s} /></strong>
                <span>{label}</span>
              </div>
            ))}
          </div>
        </section>
        <section data-brake className="l-crew" id="equipe" data-tone="cream">
          <header className="l-section-head" data-reveal>
            <h2 className="l-display">L’équipe</h2>
            <p>Les personnes qui portent {APP_NAME} au quotidien.</p>
          </header>
          <div className="l-crew-groups">
            {TEAM.map(([group, members], g) => (
              <section key={group} className="l-crew-group" style={{ '--n': members.length }}>
                <h3 className="l-crew-title" data-reveal>{group}</h3>
                <ul className="l-crew-list">
                  {members.map(([name, role, photo], i) => (
                    <li key={name} className="l-member" data-reveal style={{ '--d': `${(g * 2 + i) * 90}ms` }}>
                      <img className="l-member-photo" src={photo} alt={`${name}, ${role}`} loading="lazy" />
                      <strong>{name}</strong>
                      <span>{role}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
          <blockquote className="l-quote" data-reveal>
            <p>« Une nation ne doit pas être jugée selon la manière dont elle traite ses citoyens les plus éminents, mais ses citoyens les plus démunis. »</p>
            <footer>Nelson Mandela, <cite>Un long chemin vers la liberté</cite></footer>
          </blockquote>
        </section>
      </main>

      <footer className="l-footer">
        <span>© 2026 {APP_NAME} · preuve de concept</span>
        <span>Données fictives, stockées uniquement dans votre navigateur.</span>
        <button type="button" onClick={() => { if (window.confirm('Remettre la démo à zéro ?')) reset() }}>Réinitialiser la démo</button>
      </footer>
    </div>
  )
}
