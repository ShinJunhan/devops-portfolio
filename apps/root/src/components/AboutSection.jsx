import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import AboutNetwork from './AboutNetwork.jsx'

// About Me: a honeycomb of facts. The "About Me." tile is the section heading;
// the AWS badge sits at the centre. Hovering a tile flips it to its colour and
// previews its card beside the comb; clicking a tile keeps it open, and leaving
// the comb returns to the kept one, so the card can be read without holding the
// mouse still. A tile never navigates on click; links open only from the card.

const CREDLY = 'https://www.credly.com/badges/e8b16c20-ae51-4fcf-b172-d174a326d23e/public_url'
const BADGE_SRC = '/images/badges/aws-solutions-architect-associate.png'
const LINKEDIN_URL = 'https://www.linkedin.com/in/junhan-shin/'

// Comb geometry: pointy-top hexagons on a lattice. 640px wide at full size.
const R = 92
const HEX_W = Math.sqrt(3) * R
const HEX_H = 2 * R
const GAP = 3 // between neighbouring tiles
const PAD_X = 16 // room for the heading tile, which reaches past the lattice
const PAD_Y = 14
const COMB_W = 640 + PAD_X
const COMB_H = 460 + PAD_Y
const at = (q, r) => [PAD_X + 320 + HEX_W * (q + r / 2), PAD_Y + 2.5 * R + 1.5 * R * r]
// How long the pointer rests on a tile before it opens.
const REST_MS = 80

// The heading tile is about 1.1 times a tile, grown from the corner it shares
// with Education and Methuen so the gaps to both stay the same as elsewhere.
const TITLE_SCALE = 1.35 * 0.82
const TITLE_HEX = (() => {
  const [x, y] = at(-1, -1)
  const r = R - GAP
  const vx = x + (Math.sqrt(3) / 2) * r
  const vy = y + r / 2
  const rt = r * TITLE_SCALE
  return { x: vx - (Math.sqrt(3) / 2) * rt, y: vy - rt / 2, r: rt }
})()

const hexPoints = (cx, cy, r) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 180) * (60 * i - 90)
    return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`
  }).join(' ')

function Hex({ w, h, r }) {
  return (
    <svg className="about-cell__shape" viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      <polygon points={hexPoints(w / 2, h / 2, r)} />
    </svg>
  )
}

const stroke = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' }
const ICONS = {
  loc: (
    <svg viewBox="0 0 24 24" {...stroke} aria-hidden="true">
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  ),
  edu: (
    <svg viewBox="0 0 24 24" {...stroke} aria-hidden="true">
      <path d="M12 4L2 9l10 5 10-5-10-5z" />
      <path d="M6 11.5V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.5" />
    </svg>
  ),
  gh: (
    <svg viewBox="0 0 24 24" {...stroke} aria-hidden="true">
      <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
    </svg>
  ),
  mail: (
    <svg viewBox="0 0 24 24" {...stroke} aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M4 6.5l8 6.5 8-6.5" />
    </svg>
  ),
  // One speech bubble holding three lines, one per language.
  lang: (
    <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 4h16a1.5 1.5 0 0 1 1.5 1.5v10A1.5 1.5 0 0 1 20 17h-9l-5 4v-4H4a1.5 1.5 0 0 1-1.5-1.5v-10A1.5 1.5 0 0 1 4 4z" stroke="rgb(224,138,60)" />
      <path d="M7 8.5h10" stroke="rgb(58,125,214)" />
      <path d="M7 11h7.5" stroke="rgb(79,168,143)" />
      <path d="M7 13.5h5" stroke="rgb(224,138,60)" />
    </svg>
  ),
  // Half-filled hexagon: a credential underway.
  tf: (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <polygon points="20,4 33.9,12 33.9,28 20,36 6.1,28 6.1,12" fill="none" stroke="rgb(224,138,60)" strokeWidth="3" />
      <polygon points="20,36 6.1,28 6.1,12 20,4" fill="rgb(224,138,60)" />
    </svg>
  ),
  li: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect width="24" height="24" rx="4" fill="#0A66C2" />
      <path d="M5.3 9.4h2.9V19H5.3zM6.75 5a1.7 1.7 0 1 1 0 3.4 1.7 1.7 0 0 1 0-3.4zM10.1 9.4h2.8v1.3c.4-.75 1.35-1.55 2.8-1.55 3 0 3.55 1.95 3.55 4.5V19h-2.9v-4.75c0-1.15 0-2.6-1.6-2.6s-1.8 1.25-1.8 2.5V19h-2.85z" fill="#fff" />
    </svg>
  ),
  arrow: (
    <svg viewBox="0 0 16 16" {...stroke} aria-hidden="true">
      <path d="M5 11l6-6M6 5h5v5" />
    </svg>
  ),
}

// Simplified Massachusetts outline with Methuen and Boston, for the back of the place tile.
const MA_POINTS =
  '3.5,16.2 40.2,17.2 81.3,18.4 82.7,16.5 85.1,13.7 89.3,13.2 94.2,9.9 97.7,10.4 98.1,16.1 103.7,18.4 105.8,21.3 99.5,24.6 94.2,30.3 90.4,34.1 92.5,38.8 96.7,40.2 103,49.2 104.8,54 107.9,62.5 117,64.4 126.5,63 124.4,55.4 123.7,50.2 119.8,47.8 124.7,49.2 128.6,56.4 128.9,67.3 123,68.7 112.5,70.6 103.3,73.9 101.2,65.8 94.9,69.6 87.2,75.8 86.9,67.7 84.4,63.5 78.1,56.8 78.1,50.7 63.4,51.1 28.3,50.2 4.5,49.2 3.8,42.1'
const MAP = (
  <svg viewBox="0 0 132 92" className="about-map" aria-hidden="true">
    <polygon points={MA_POINTS} fill="rgba(255,255,255,.16)" stroke="#fff" strokeWidth="1.1" strokeLinejoin="round" />
    <circle cx="89.4" cy="34.6" r="2.6" fill="#fff" />
    <path d="M84.7 17.2c0 0-6-6.2-6-10.2a6 6 0 0 1 12 0c0 4-6 10.2-6 10.2z" fill="#fff" />
    <circle cx="84.7" cy="6.8" r="2.3" fill="rgb(58,125,214)" />
    <text x="60.7" y="11.2" textAnchor="middle" className="about-map__label">METHUEN</text>
    <text x="71.4" y="40.6" textAnchor="middle" className="about-map__label">BOSTON</text>
  </svg>
)

// Each tile: where it sits, its colour (the back face and the card frame), what
// the front and back say, and what its card holds. Copy is the approved wording.
const TILES = [
  { id: 'edu', q: 0, r: -1, color: 'rgb(79,168,143)', front: 'Education', back: <>B.S., Information<br />and Statistics</>, label: 'Education' },
  { id: 'gh', q: 1, r: -1, color: '#1F2E44', iconColor: 'var(--text-primary)', front: 'GitHub', back: 'ShinJunhan', label: 'GitHub', title: 'github.com/ShinJunhan', link: ['Open GitHub', 'https://github.com/ShinJunhan'] },
  { id: 'loc', q: -1, r: 0, color: 'rgb(58,125,214)', front: 'Methuen, MA', back: MAP, label: 'Based in', title: 'Methuen, Massachusetts' },
  { id: 'li', q: 1, r: 0, color: '#0A66C2', front: 'LinkedIn', back: 'Connect', label: 'LinkedIn', title: 'linkedin.com/in/junhan-shin', link: LINKEDIN_URL ? ['Open LinkedIn', LINKEDIN_URL] : null },
  { id: 'lang', q: -1, r: 1, color: 'rgb(224,138,60)', front: 'Languages', back: <>English, Korean,<br />Japanese</>, label: 'Languages' },
  { id: 'mail', q: 0, r: 1, color: '#3D6B52', iconColor: 'var(--c-forest)', front: 'Email', back: <>junhanshin.dev<br />@gmail.com</>, label: 'Email', title: 'junhanshin.dev@gmail.com', link: ['Send an email', 'mailto:junhanshin.dev@gmail.com'] },
  { id: 'tf', q: 1, r: 1, color: 'rgb(224,138,60)', front: 'Next', back: <>Terraform<br />Associate</>, label: 'Next', title: 'HashiCorp Terraform Associate', sub: ['In progress'] },
]
const BADGE = { id: 'badge', color: 'rgb(22,112,206)', label: 'AWS SAA', title: 'AWS Certified Solutions Architect – Associate', sub: ['Issued Nov 11, 2026.', 'Valid through Nov 11, 2029.'], link: ['Verify on Credly', CREDLY] }
const GHOSTS = [
  { q: 2, r: -1, name: 'CKA', note: 'Planned' },
  { q: -2, r: 1, name: 'SysOps', note: 'Planned' },
]
const LANGUAGES = [
  ['English', 'Fluent', 'rgb(58,125,214)'],
  ['Korean', 'Native', 'rgb(79,168,143)'],
  ['Japanese', 'Intermediate', 'rgb(224,138,60)'],
]
const ALL = [BADGE, ...TILES]
const byId = Object.fromEntries(ALL.map((t) => [t.id, t]))

function CardBody({ item }) {
  if (item.id === 'edu') {
    return (
      <div className="about-card__edu">
        <span className="about-card__school">Chungnam National University</span>
        <span className="about-card__degree">Bachelor of Science</span>
        <span className="about-card__field">Information and Statistics</span>
        <span className="about-card__minor">
          <span className="about-card__minor-pre">Minor in</span> <span className="about-card__minor-name">Computer Science and Engineering</span>
        </span>
        <span className="about-card__meta">Daejeon, South Korea, Class of 2018</span>
      </div>
    )
  }
  if (item.id === 'lang') {
    return (
      <ul className="about-card__langs">
        {LANGUAGES.map(([name, level, c]) => (
          <li key={name} style={{ '--dot': c }}>
            <b>{name}</b>
            <i>{level}</i>
          </li>
        ))}
      </ul>
    )
  }
  return (
    <>
      <p className="about-card__title">{item.title}</p>
      {item.sub && (
        <p className="about-card__sub">
          {item.sub.map((line, i) => (
            <span key={line}>
              {i > 0 && <br />}
              {line}
            </span>
          ))}
        </p>
      )}
    </>
  )
}

function Card({ item }) {
  const external = item.link && item.link[1].startsWith('http')
  return (
    <div className="about-card" style={{ '--pc': item.color }} data-net-avoid aria-live="polite">
      <span className={`about-card__label about-card__label--${item.id}`}>
        <span className="about-card__label-icon" aria-hidden="true">
          {item.id === 'badge' ? <img src={BADGE_SRC} alt="" /> : ICONS[item.id]}
        </span>
        {item.label}
      </span>
      <CardBody item={item} />
      {item.link && (
        <a className="about-card__link" href={item.link[1]} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
          {item.link[0]}
          {ICONS.arrow}
        </a>
      )}
    </div>
  )
}

export default function AboutSection() {
  const sectionRef = useRef(null)
  const stageRef = useRef(null)
  // Clicking keeps a tile open (pinned); hovering previews another tile's card,
  // and leaving the comb goes back to the pinned one.
  const [pinned, setPinned] = useState('badge')
  const [preview, setPreview] = useState(null)
  const active = preview ?? pinned
  const [entered, setEntered] = useState(false)
  const [scale, setScale] = useState(1)
  const timer = useRef(0)

  // Plays the tiles' entrance once, the first time the section is on screen.
  useEffect(() => {
    const el = sectionRef.current
    if (!el) return undefined
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setEntered(true)
        io.disconnect()
      }
    }, { threshold: 0.2 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Below the two-column width the comb shrinks to fit its column.
  useLayoutEffect(() => {
    const el = stageRef.current
    if (!el) return undefined
    const ro = new ResizeObserver(() => {
      const w = el.clientWidth
      setScale(w >= COMB_W ? 1 : Math.max(0.42, w / COMB_W))
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => () => clearTimeout(timer.current), [])

  // The "01 About Me" marker sits above the heading tile, matching "02 Projects"
  // below. It is placed once the tiles have landed, and again on every resize.
  const [mark, setMark] = useState(null)
  useEffect(() => {
    if (!entered) return undefined
    const place = () => {
      const s = sectionRef.current
      const t = s?.querySelector('.about-cell--title')
      if (!s || !t) return
      const a = s.getBoundingClientRect()
      const r = t.getBoundingClientRect()
      setMark({ left: r.left - a.left, top: Math.max(18, r.top - a.top - 56) })
    }
    const settle = setTimeout(place, 1800)
    window.addEventListener('resize', place)
    return () => {
      clearTimeout(settle)
      window.removeEventListener('resize', place)
    }
  }, [entered, scale])

  // Previews a tile after the pointer has rested on it for a moment, so a quick
  // sweep across the comb does not flicker through every card.
  const rest = (id) => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setPreview(id), REST_MS)
  }
  const leaveTile = () => clearTimeout(timer.current)
  const leaveComb = () => {
    clearTimeout(timer.current)
    setPreview(null)
  }
  const pin = (id) => {
    clearTimeout(timer.current)
    setPinned(id)
    setPreview(null)
  }

  const cellStyle = (x, y, w, h, extra) => ({ left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px`, ...extra })
  const tileProps = (id, label) => ({
    type: 'button',
    'aria-pressed': pinned === id,
    'aria-controls': 'about-card',
    'aria-label': label,
    onPointerEnter: (e) => e.pointerType === 'mouse' && rest(id),
    onPointerLeave: leaveTile,
    // Keyboard focus previews, Enter or Space pins; a tap on a phone pins.
    onFocus: () => setPreview(id),
    onClick: () => pin(id),
  })

  const item = byId[active] || BADGE
  const [bx, by] = at(0, 0)
  const badgeImg = (600 * (R - GAP)) / 291.5 // the PNG's hexagon is 291.5 of its 600px

  return (
    <section ref={sectionRef} id="about" className={`about${entered ? ' about--in' : ''}`} aria-labelledby="about-heading">
      <AboutNetwork hostRef={sectionRef} watch={active} />
      {mark && (
        <div className="pj-mark pj-mark--about" style={{ left: `${mark.left}px`, top: `${mark.top}px` }}>
          <span className="pj-mark__n">01</span>
          <span className="pj-mark__t">About Me</span>
        </div>
      )}
      <div className="about__stage" ref={stageRef}>
        <div
          className="about__comb-wrap"
          style={{ width: `${COMB_W * scale}px`, height: `${COMB_H * scale}px` }}
          onPointerLeave={leaveComb}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) leaveComb()
          }}
        >
          <div className="about__comb" style={{ width: `${COMB_W}px`, height: `${COMB_H}px`, transform: scale === 1 ? undefined : `scale(${scale})` }}>
            {/* The section heading, set in its own tile. */}
            <div
              className="about-cell about-cell--title"
              style={cellStyle(TITLE_HEX.x, TITLE_HEX.y, Math.sqrt(3) * (TITLE_HEX.r + GAP), 2 * (TITLE_HEX.r + GAP), { '--d': '0.8s', '--fx': '-200px', '--fy': '-60px', '--fr': '-12deg' })}
            >
              <Hex w={Math.sqrt(3) * (TITLE_HEX.r + GAP)} h={2 * (TITLE_HEX.r + GAP)} r={TITLE_HEX.r} />
              <h2 id="about-heading" className="about-cell__heading">
                About<br />
                <span>Me.</span>
              </h2>
            </div>

            <button
              className={`about-cell about-cell--badge${active === 'badge' ? ' is-on' : ''}`}
              data-q="0"
              data-r="0"
              style={cellStyle(bx, by, HEX_W, HEX_H, { '--d': '1s', '--fy': '-160px' })}
              {...tileProps('badge', 'AWS SAA (AWS Certified Solutions Architect – Associate)')}
            >
              {/* The shadow is cast by a hexagon just inside the badge's own edge, not by the square image,
                  so no browser can draw the image's transparent corners as a grey box. */}
              <Hex w={HEX_W} h={HEX_H} r={R - GAP - 3} />
              <img src={BADGE_SRC} alt="AWS SAA (AWS Certified Solutions Architect – Associate) badge" style={{ width: `${badgeImg}px`, height: `${badgeImg}px` }} />
            </button>

            {TILES.map((t, i) => {
              const [x, y] = at(t.q, t.r)
              return (
                <button
                  key={t.id}
                  className={`about-cell about-cell--tile${active === t.id ? ' is-on' : ''}`}
                  data-q={t.q}
                  data-r={t.r}
                  style={cellStyle(x, y, HEX_W, HEX_H, {
                    '--c': t.color,
                    '--ic': t.iconColor || t.color,
                    '--d': `${1.15 + i * 0.1}s`,
                    '--fx': `${(t.q + t.r / 2) * 240}px`,
                    '--fy': `${t.r * 200 + (i % 2 ? 60 : -60)}px`,
                    '--fr': `${(i % 2 ? 1 : -1) * 16}deg`,
                  })}
                  {...tileProps(t.id, t.front)}
                >
                  <span className="about-cell__card">
                    <span className="about-cell__face about-cell__face--front">
                      <Hex w={HEX_W} h={HEX_H} r={R - GAP} />
                      <span className="about-cell__in">
                        <span className={`about-cell__icon about-cell__icon--${t.id}`}>{ICONS[t.id]}</span>
                        <b>{t.front}</b>
                      </span>
                    </span>
                    <span className="about-cell__face about-cell__face--back" aria-hidden="true">
                      <Hex w={HEX_W} h={HEX_H} r={R - GAP} />
                      <span className="about-cell__in">
                        {t.id === 'loc' ? (
                          t.back
                        ) : (
                          <>
                            <span className="about-cell__k">{t.label}</span>
                            <span className="about-cell__v">{t.back}</span>
                          </>
                        )}
                      </span>
                    </span>
                  </span>
                </button>
              )
            })}

            {GHOSTS.map((g, i) => {
              const [x, y] = at(g.q, g.r)
              return (
                <div key={g.name} className="about-cell about-cell--ghost" aria-hidden="true" style={cellStyle(x, y, HEX_W, HEX_H, { '--d': `${1.8 + i * 0.1}s`, '--fx': '100px', '--fy': `${30 * i}px`, '--fr': '8deg' })}>
                  <Hex w={HEX_W} h={HEX_H} r={R - GAP} />
                  <span className="about-cell__in">
                    <b>{g.name}</b>
                    <small>{g.note}</small>
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        <div className="about__card-col" id="about-card">
          <Card key={item.id} item={item} />
        </div>
      </div>
    </section>
  )
}
