import { useEffect, useRef, useState } from 'react'
import './landing.css'
import { useStore } from '../store'
import { APP_NAME } from '../data'
import { Logo, Mark, COLORS } from '../Logo'
import humains from '../assets/humains.png'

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

const Icon = {
  demande: <svg viewBox="0 0 24 24"><path d="M6 3h9l3 3v15H6z" /><path d="M9 10h6M9 14h6M9 18h3" /></svg>,
  lien: <svg viewBox="0 0 24 24"><path d="M3 17c3-6 6-9 9-9s6 3 9 9" /><path d="M3 17h18M8 17v-4M12 17V8M16 17v-4" /></svg>,
  atelier: <svg viewBox="0 0 24 24"><path d="M4 20l8-8" /><path d="M11 5l3-2 7 7-2 3-3-1-4 4-2-2 4-4z" /></svg>,
  sortie: <svg viewBox="0 0 24 24"><path d="M5 21V4h9v17" /><path d="M14 12h6M17 9l3 3-3 3" /><circle cx="11" cy="12" r=".6" /></svg>,
}

const STEP_COLORS = [[COLORS.bleu, '#1e211f'], [COLORS.vert, '#1e211f'], [COLORS.orange, '#1e211f'], [COLORS.bordeau, '#fbf7f2']]

const STEPS = [
  ['demande', 'La demande', 'L’organisation interne décrit le projet de la personne avec le strict nécessaire : nom, prénom, métier visé, motivation, date de sortie. Rien d’autre.'],
  ['lien', 'La mise en relation', 'Un artisan validé par la plateforme, proche de l’établissement, accepte de devenir parrain. L’organisation interne valide le parcours.'],
  ['atelier', 'Les séances', 'L’organisation interne fixe les dates avec l’artisan. À l’atelier, on apprend en faisant ; après chaque séance, l’artisan note les progrès en quelques clics.'],
  ['sortie', 'La sortie', 'Avec l’accord de la personne en réinsertion, le dossier passe au milieu ouvert ou à France Travail. Elle garde son parcours, ses attestations et son portfolio.'],
]

const ACTORS = [
  ['artisan', 'Les artisans', 'Menuisiers, couturières, boulangers… Ils transmettent leur métier, à leur rythme, entre deux chantiers.', 'Espace artisan'],
  ['spip', 'L’organisation interne', 'Conseillers et établissements construisent les parcours, fixent les séances et préparent la sortie.', 'Espace organisation'],
  ['personne', 'Les personnes accompagnées', 'Elles apprennent un métier, gardent la trace de leurs progrès et repartent avec un portfolio.', 'Espace personne'],
  //['plateforme', `L’équipe ${APP_NAME}`, 'Elle valide les artisans, veille à la qualité et mesure l’impact pour convaincre financeurs et établissements.', 'Back-office'],
]

const PROMISES = [
  'Chacun ne voit **que ce qui le concerne.** Un artisan ne voit jamais le motif de condamnation.',
  'Aucune donnée **non pertinente** n’est stockée : ni adresse, ni numéro d’écrou, ni situation pénale.',
  'Le **consentement de la personne** avant chaque partage, et chaque consultation tracée.',
  'Des données **hébergées en France** ou dans l’Union européenne.',
  'Pensé pour **le téléphone,** parce que les artisans l’utilisent entre deux chantiers.',
]

const NAV = [['transmettre', 'Transmettre'], ['ensemble', 'Ensemble'], ['confiance', 'En confiance'], ['suite', 'Pour la suite']]

function Portrait({ kind }) {
  const shapes = {
    artisan: <><path d="M20 120 L60 30 L100 120 Z" /><rect x="70" y="70" width="60" height="16" transform="rotate(-25 100 78)" /></>,
    spip: <><rect x="30" y="34" width="70" height="86" /><path d="M44 56h42M44 72h42M44 88h26" /><circle cx="112" cy="40" r="16" /></>,
    personne: <><path d="M75 128 C75 90 75 70 75 50" /><path d="M75 82 C55 80 42 66 40 46 C60 48 73 62 75 82Z" /><path d="M75 66 C93 62 106 48 108 30 C90 32 77 46 75 66Z" /></>,
    plateforme: <><circle cx="40" cy="50" r="12" /><circle cx="110" cy="44" r="12" /><circle cx="76" cy="110" r="12" /><path d="M50 56l50-8M46 60l24 40M104 54l-22 46" /></>,
  }
  return <svg className={`l-portrait ${kind}`} viewBox="0 0 150 150" aria-hidden="true">{shapes[kind]}</svg>
}

export default function Landing() {
  const { reset } = useStore()
  const root = useRef(null)
  const hero = useRef(null)
  const manifesto = useRef(null)
  const steps = useRef(null)
  const promises = useRef(null)
  const [tone, setTone] = useState('cream')
  const [active, setActive] = useState('')
  const [scrolled, setScrolled] = useState(false)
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
        setScrolled(window.scrollY > window.innerHeight * 0.6)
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
      <a className="l-logo" href="#/" onClick={scrollToId('top')} aria-label={`${APP_NAME}, retour en haut`}>
        <Mark />
      </a>

      <nav className={`l-nav ${scrolled ? 'show' : ''}`} aria-label="Sections">
        <ul>
          {NAV.map(([id, label]) => (
            <li key={id}><a href="#/" onClick={scrollToId(id)} className={active === id ? 'active' : ''}>{label}</a></li>
          ))}
        </ul>
      </nav>
      <a className="l-cta-top" href="#/connexion">Se connecter</a>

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
                <p className="l-hero-welcome">Parce qu’un savoir-faire ouvre des portes que les murs referment.</p>
              </div>
            </div>
            <div className="l-hero-art"><img src={humains} alt="" /></div>
          </div>
          <p className="l-hero-caption" data-reveal>Démonstrateur · données fictives</p>
          <a className="l-scroll-hint" href="#/" onClick={scrollToId('manifeste')}>Faites défiler <span aria-hidden="true">↓</span></a>
        </section>

        <section data-brake className="l-manifesto" id="manifeste" data-tone="cream" ref={manifesto}>
          <div className="l-sticky">
            <p className="l-manifesto-text">
              <Words text={`**${APP_NAME}** est une plateforme qui centralise les dispositifs de **réinsertion professionnelle** des personnes détenues, sans les remplacer.\n Elle met en relation les **conseillers SPIP** avec des **artisans de métiers en tension,** prêts à **s’engager** comme mentors. Ensemble, ils orientent la personne vers les **formations** existantes, organisent des immersions et **préparent son embauche.**`} />
            </p>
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
              {STEPS.map(([icon, title, text], i) => (
                <li key={title} className={`l-card ${i === step ? 'open' : ''} ${i < step ? 'past' : ''}`} style={{ '--c': STEP_COLORS[i][0], '--fg': STEP_COLORS[i][1] }}>
                  <div className="l-card-head">
                    <span className="l-icon">{Icon[icon]}</span>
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
            {ACTORS.map(([kind, title, text, cta], i) => (
              <a key={kind} className="l-actor" href={`#/${kind}`} data-reveal style={{ '--d': `${i * 110}ms` }}>
                <div className="l-actor-visual"><Portrait kind={kind} /></div>
                <h3>{title}</h3>
                <p>{text}</p>
                <span className="l-link">{cta} <span aria-hidden="true">→</span></span>
              </a>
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

        <section data-brake className="l-contact" id="suite" data-tone="cream">
          <div className="l-contact-band">
            <p className="l-kicker" data-reveal>Convaincu·e ? Alors transmettons ensemble !</p>
            <p className="l-contact-title" data-reveal>Explorer le démonstrateur</p>
            <ul className="l-doors">
              {[['artisan', 'Je suis artisan'], ['spip', 'Organisation interne'], ['personne', 'Je suis accompagné·e']].map(([k, l], i) => (
                <li key={k} data-reveal style={{ '--d': `${i * 80}ms` }}><a href={`#/${k}`}>{l}<span aria-hidden="true">→</span></a></li>
              ))}
            </ul>
          </div>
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
