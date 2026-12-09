export const COLORS = {
  rose: '#f6b7b6',
  vert: '#d2d050',
  orange: '#e9511d',
  bordeau: '#9a1449',
  bleu: '#cdeaf9',
}

export const ROLE_COLORS = {
  artisan: COLORS.vert,
  spip: COLORS.bleu,
  personne: COLORS.orange,
  plateforme: COLORS.bordeau,
}

const BAR = { x: -55, y: -20, width: 110, height: 40 }

const PARTS = [
  { kind: 'rect', x: 140, y: 0, width: 40, height: 110, color: COLORS.vert },
  { kind: 'corner', color: COLORS.rose },
  { kind: 'rect', x: 210, y: 141, width: 110, height: 40, color: COLORS.vert },
  { kind: 'bar', cx: 234, cy: 235, angle: 45, color: COLORS.bleu },
  { kind: 'rect', x: 140, y: 212, width: 40, height: 110, color: COLORS.orange },
  { kind: 'bar', cx: 86, cy: 235, angle: -45, color: COLORS.bordeau },
  { kind: 'rect', x: 0, y: 141, width: 110, height: 40, color: COLORS.orange },
  { kind: 'bar', cx: 86, cy: 87, angle: 45, color: COLORS.bleu },
]

function MarkShapes({ mono }) {
  return PARTS.map((p, i) => {
    const fill = mono || p.color
    if (p.kind === 'corner') return <path key={i} d="M228 0H320V92H280V40H228Z" fill={fill} />
    if (p.kind === 'bar') return <rect key={i} {...BAR} fill={fill} transform={`translate(${p.cx} ${p.cy}) rotate(${p.angle})`} />
    return <rect key={i} x={p.x} y={p.y} width={p.width} height={p.height} fill={fill} />
  })
}

export function Mark({ mono, className, title }) {
  return (
    <svg className={className} viewBox="0 0 320 322" role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <MarkShapes mono={mono} />
    </svg>
  )
}

export function Logo({ className, textColor = '#141414', title = 'PRAM, Programme de réinsertion par l’artisanat et les métiers' }) {
  return (
    <svg className={className} viewBox="0 0 850 325" role={title ? 'img' : undefined} aria-label={title || undefined} aria-hidden={title ? undefined : true}>
      <MarkShapes />
      <g fill={textColor} fontFamily="Roboto, system-ui, sans-serif">
        <text x="352" y="233" fontSize="128" fontWeight="700" textLength="362" lengthAdjust="spacingAndGlyphs">PRAM</text>
        <text x="356" y="276" fontSize="30" fontWeight="300" textLength="436" lengthAdjust="spacing">PROGRAMME DE RÉINSERTION</text>
        <text x="356" y="313" fontSize="30" fontWeight="300" textLength="490" lengthAdjust="spacing">PAR L’ARTISANAT ET LES MÉTIERS</text>
      </g>
    </svg>
  )
}
