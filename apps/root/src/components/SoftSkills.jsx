import { useContext, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { BandReveal } from './bandReveal.js'

// Five axes, apex up. `value` is the share of the full radius each axis
// reaches (0–1) — draft weighting, meant to be tuned rather than measured.
// Each axis carries its note: a figure with its caption, role tags, a
// one-line headline, and a body. In `body`, **double asterisks** mark the
// keywords drawn bold in the skill's color, one keyword at a time.
const AXES = [
  {
    id: 'leadership',
    color: 'var(--soft-leadership)',
    label: 'Leadership',
    value: 0.94,
    fig: '5',
    cap: 'lead roles held',
    // Wider than its tags need, so the justified body sets evenly.
    noteWidth: 444,
    tags: ['Operations Manager', 'Team Lead', 'Deputy Squad Lead'],
    head: 'I held lead roles in teaching, program operations, and cloud infrastructure.',
    body:
      'As an educator, I planned my own classes and set **learning goals** for each student. As a public-private operations manager, I **delegated** work across the **program staff** and kept each **training cohort** on schedule. As a team lead on cloud projects, I made **clear decisions** under tight deadlines and kept the team focused on the goal. In every role, I took responsibility for the results and **followed through** on every commitment I made.',
  },
  {
    id: 'communication',
    color: 'var(--soft-communication)',
    label: 'Communication',
    value: 0.97,
    fig: '8+ yrs',
    cap: 'in education',
    // Wider than its stacked tags need, so the justified body sets evenly.
    noteWidth: 378,
    tags: ['Educator', 'Academic Coach', 'Team Lead'],
    head: 'Ten years as an educator taught me to explain complex ideas to any audience.',
    body:
      'Management recognized how clearly I communicated with **students**, **parents**, and **school partners**. As an operations manager, I served as the **main point of contact** between government and private partners. I wrote clear **progress reports** and **meeting briefs** for both sides. In cloud projects, that clarity carries into my **technical documentation** and the **presentation** I gave for every project.',
  },
  {
    id: 'adaptability',
    color: 'var(--soft-adaptability)',
    label: 'Adaptability',
    value: 0.9,
    fig: '3',
    cap: 'professions',
    // Wider than its tags need, so the justified body sets evenly.
    noteWidth: 424,
    tags: ['Educator', 'Operations Manager', 'Cloud Engineer'],
    head: 'When a plan breaks, I adjust it quickly and keep the goal in sight.',
    body:
      'As an educator, I changed my pace for each student. As an operations manager, I **adjusted program plans** promptly when funding or partner requirements shifted. I then moved into cloud infrastructure and built **new technical skills** one project at a time. On each new team, I adapted as a **team player** to new people and new ways of working.',
  },
  {
    id: 'budget',
    color: 'var(--soft-budget)',
    label: 'Budget ownership',
    value: 0.85,
    fig: '₩1.4B',
    cap: 'annual program budget',
    tags: ['Operations Manager', 'FinOps'],
    head: 'I managed an annual program budget of about 1.4 billion KRW.',
    body:
      'As an operations manager, I handled **budget tracking** against government and private funding sources. I also prepared the **spending reports** for both sides. I bring the same **cost discipline** to cloud work through a **cost analysis** for each project.',
  },
  {
    id: 'crisis',
    color: 'var(--soft-conflict)',
    label: 'Conflict Resolution',
    value: 0.88,
    fig: '1 : 1',
    cap: 'before any escalation',
    // Two px past the default, so the justified body sets evenly.
    noteWidth: 352,
    tags: ['Educator', 'Operations', 'Team Lead'],
    // Non-breaking spaces keep "one on one" together on one line.
    head: 'In every role, I resolved disagreements one on one before they grew.',
    body:
      'As an educator and coach, I used **active listening** to turn parent concerns into a **shared plan** for each student. As an operations manager, I worked out scheduling and scope disputes with **vendors** and **partner agencies**. As a team lead, I heard each side of a technical debate before the team agreed on a direction.',
  },
]

// Turns the **keyword** marks in a note body into <strong> runs.
function NoteText({ text }) {
  return text.split(/\*\*(.+?)\*\*/g).map((part, i) =>
    i % 2 ? <strong key={i}>{part}</strong> : part
  )
}

// Chart geometry, in viewBox units. The label ring sits outside the outer
// grid ring so the text never crosses the pentagon.
const VB = 420
const CX = VB / 2
const CY = VB / 2
const R = 148
// Pushed further out than the outer ring to clear body-sized labels: the
// text is set at 1rem+, so a tighter ring would put the text back over the
// pentagon's edge.
const LABEL_R = R * 1.18
const RINGS = [0.25, 0.5, 0.75, 1]
// Extra clearance in px between a label's box and its vertex, on top of the
// ring above — the ring is measured to the anchor point, not to the glyphs.
const LABEL_GAP = 10

// The apex label sits fully above its point rather than beside it, so the
// same ring and gap put it visibly further from the shape than the four
// that flank it. It gets its own, tighter pair.
const TOP_LABEL_R = R * 1.08
const TOP_LABEL_GAP = 3

// Apex up, then clockwise.
function pointAt(i, radius) {
  const a = (-90 + i * 72) * (Math.PI / 180)
  return { x: CX + Math.cos(a) * radius, y: CY + Math.sin(a) * radius }
}

function ringPath(scale) {
  return AXES.map((_, i) => {
    const p = pointAt(i, R * scale)
    return `${p.x.toFixed(2)},${p.y.toFixed(2)}`
  }).join(' ')
}

const DATA_PATH = AXES.map((axis, i) => {
  const p = pointAt(i, R * axis.value)
  return `${p.x.toFixed(2)},${p.y.toFixed(2)}`
}).join(' ')

// Which side of the chart a label sits on, so it grows away from the shape
// instead of overlapping it.
function anchorFor(i) {
  if (i === 0) return 'center'
  return i <= 2 ? 'start' : 'end'
}

// Below this width there is no room to ring the chart with body-sized
// labels — at 375px a label is nearly as wide as the whole pentagon, so
// they would sit on the shape and run past the band. The chart keeps the
// width to itself and the labels become a legend under it.
function useIsPhone() {
  const query = '(max-width: 620px)'
  const [phone, setPhone] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(query).matches
  )
  useEffect(() => {
    const mq = window.matchMedia(query)
    const onChange = (e) => setPhone(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return phone
}

export default function SoftSkills({ baseDelay = 0 }) {
  const reduceMotion = useReducedMotion()
  const inView = useContext(BandReveal)
  const phone = useIsPhone()
  // Index of the axis whose evidence is open in the modal, or null. The
  // modal serves the phone legend only; on wider screens the note opens
  // beside the label instead.
  const [openAt, setOpenAt] = useState(null)
  const openId = openAt === null ? null : AXES[openAt].id
  // Hovered (or focused) quality, and the one a click has pinned open.
  const [hov, setHov] = useState(null)
  const [pin, setPin] = useState(null)
  const focus = phone ? null : hov ?? pin
  const radarRef = useRef(null)

  // Escape lets go of a pinned note.
  useEffect(() => {
    if (pin === null) return undefined
    const onKey = (e) => { if (e.key === 'Escape') setPin(null) }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [pin])

  return (
    <motion.div
      ref={radarRef}
      className={`radar${focus !== null ? ' has-focus' : ''}`}
      initial="hidden"
      animate={inView ? 'visible' : 'hidden'}
      variants={{
        hidden: {},
        visible: {
          transition: {
            delayChildren: reduceMotion ? 0 : baseDelay,
            staggerChildren: reduceMotion ? 0 : 0.14,
          },
        },
      }}
    >
      <motion.div
        className="radar__chart"
        variants={{
          hidden: { opacity: reduceMotion ? 1 : 0, scale: reduceMotion ? 1 : 0.94 },
          visible: { opacity: 1, scale: 1, transition: { duration: reduceMotion ? 0 : 0.5, ease: 'easeOut' } },
        }}
      >
        {/* The stage is the square the chart is drawn in; the labels sit on
            the ring outside it and spill into the column's side padding. */}
        <div className="radar__stage">
        <svg viewBox={`0 0 ${VB} ${VB}`} className="radar__svg" role="img" aria-label="Soft skills radar chart">
          {RINGS.map((s) => (
            <polygon
              key={s}
              points={ringPath(s)}
              fill="none"
              stroke="var(--radar-grid)"
              strokeWidth="1"
            />
          ))}
          {AXES.map((axis, i) => {
            const p = pointAt(i, R)
            return (
              <line
                key={axis.id}
                x1={CX}
                y1={CY}
                x2={p.x}
                y2={p.y}
                stroke="var(--radar-grid)"
                strokeWidth="1"
              />
            )
          })}

          {/* Flat fill, flat stroke — no gradient, no shadow. */}
          <motion.polygon
            points={DATA_PATH}
            fill="var(--radar-fill)"
            stroke="var(--radar-line)"
            strokeWidth="2"
            strokeLinejoin="round"
            initial={reduceMotion ? false : { opacity: 0, scale: 0.6 }}
            animate={inView ? { opacity: 1, scale: 1 } : {}}
            transition={{ duration: reduceMotion ? 0 : 0.6, delay: reduceMotion ? 0 : baseDelay + 0.15, ease: 'easeOut' }}
            style={{ transformOrigin: `${CX}px ${CY}px` }}
          />

          {AXES.map((axis, i) => {
            const p = pointAt(i, R * axis.value)
            const on = axis.id === openId
            return (
              <circle
                key={axis.id}
                cx={p.x}
                cy={p.y}
                r={on ? 7 : 4.5}
                fill={on ? axis.color : 'var(--card-bg)'}
                stroke={axis.color}
                strokeWidth="2"
              />
            )
          })}
        </svg>

        {/* Labels are real buttons layered over the chart rather than SVG
            text, so they get a focus ring, a hit area, and normal styling. */}
        {!phone &&
          AXES.map((axis, i) => {
            const anchor = anchorFor(i)
            const p = pointAt(i, anchor === 'center' ? TOP_LABEL_R : LABEL_R)
            const shift =
              anchor === 'center' ? `translate(-50%, calc(-100% - ${TOP_LABEL_GAP}px))`
              : anchor === 'start' ? `translate(${LABEL_GAP}px, -50%)`
              : `translate(calc(-100% - ${LABEL_GAP}px), -50%)`
            return (
              <button
                key={axis.id}
                type="button"
                className={`radar__label${i === focus ? ' is-focus' : ''}`}
                aria-expanded={i === focus}
                aria-controls="soft-note"
                onMouseEnter={() => setHov(i)}
                onMouseLeave={() => setHov(null)}
                onFocus={() => setHov(i)}
                onBlur={() => setHov(null)}
                onClick={() => setPin((cur) => (cur === i ? null : i))}
                style={{
                  '--axis-color': axis.color,
                  left: `${(p.x / VB) * 100}%`,
                  top: `${(p.y / VB) * 100}%`,
                  transform: shift,
                }}
              >
                {axis.label}
              </button>
            )
          })}
        </div>
      </motion.div>

      {/* Same buttons, same modal — just listed under the chart instead of
          ringed around it, where there is no room for them. */}
      {phone && (
        <motion.ul
          className="radar__legend"
          variants={{
            hidden: { opacity: reduceMotion ? 1 : 0, y: reduceMotion ? 0 : 12 },
            visible: { opacity: 1, y: 0, transition: { duration: reduceMotion ? 0 : 0.45, ease: 'easeOut' } },
          }}
        >
          {AXES.map((axis, i) => (
            <li key={axis.id}>
              <button
                type="button"
                className={`radar__legend-item${axis.id === openId ? ' radar__legend-item--on' : ''}`}
                style={{ '--axis-color': axis.color }}
                aria-haspopup="dialog"
                onClick={() => setOpenAt(i)}
              >
                <span className="radar__legend-dot" aria-hidden="true" />
                {axis.label}
              </button>
            </li>
          ))}
        </motion.ul>
      )}

      <motion.p
        className="radar__hint"
        variants={{
          hidden: { opacity: reduceMotion ? 1 : 0, y: reduceMotion ? 0 : 12 },
          visible: { opacity: 1, y: 0, transition: { duration: reduceMotion ? 0 : 0.45, ease: 'easeOut' } },
        }}
      >
        Select any point on the chart to see what backs it up.
      </motion.p>

      {!phone && <SoftNote at={focus} radarRef={radarRef} />}

      <EvidenceModal
        at={openAt}
        onClose={() => setOpenAt(null)}
        onStep={(delta) => setOpenAt((cur) => (cur + delta + AXES.length) % AXES.length)}
        reduceMotion={reduceMotion}
      />
    </motion.div>
  )
}

// Rendered into document.body rather than in place: the radar sits inside
// animated wrappers, and a transformed ancestor makes `position: fixed`
// resolve against that ancestor instead of the viewport.
function EvidenceModal({ at, onClose, onStep, reduceMotion }) {
  const cardRef = useRef(null)
  const isOpen = at !== null

  // Keyed on open/closed alone, deliberately: the callbacks below are fresh
  // on every render, and folding them in here would re-run this on each
  // navigation — pulling focus back out to the vertex mid-read.
  useEffect(() => {
    if (!isOpen) return
    const returnTo = document.activeElement
    cardRef.current?.focus()
    // Hands the caret back to the vertex that opened this, so closing
    // doesn't drop the reader at the top of the document.
    return () => returnTo?.focus?.()
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    function onKeyDown(e) {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowLeft') onStep(-1)
      else if (e.key === 'ArrowRight') onStep(1)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [isOpen, onClose, onStep])

  if (!isOpen) return null
  const axis = AXES[at]

  return createPortal(
    <div className="radar-modal">
      <div className="radar-modal__backdrop" onClick={onClose} aria-hidden="true" />
      <motion.div
        className="radar-modal__card"
        ref={cardRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="radar-modal-title"
        style={{ '--axis-color': axis.color }}
        initial={reduceMotion ? false : { opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.22, ease: 'easeOut' }}
      >
        <button type="button" className="radar-modal__close" onClick={onClose} aria-label="Close">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <path d="M5 5l14 14M19 5L5 19" />
          </svg>
        </button>

        <span className="radar-modal__eyebrow">Evidence</span>
        <h3 className="radar-modal__title" id="radar-modal-title">{axis.label}</h3>
        <p className="radar-modal__body">
          {axis.head} <NoteText text={axis.body} />
        </p>

        <div className="radar-modal__nav">
          <button type="button" className="radar-modal__step" onClick={() => onStep(-1)} aria-label="Previous skill">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>
          <span className="radar-modal__count">{at + 1} / {AXES.length}</span>
          <button type="button" className="radar-modal__step" onClick={() => onStep(1)} aria-label="Next skill">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </motion.div>
    </div>,
    document.body
  )
}

// The note that opens beside a hovered or pinned label: the quality's figure
// and caption with its role tags, a one-line headline, and the body. Behind
// the chart, the quality's name rises huge and drifts in from its side, and
// the rest of the chart dims around a light on the label.
function SoftNote({ at, radarRef }) {
  const noteRef = useRef(null)
  const echoRef = useRef(null)
  const spotRef = useRef(null)
  // Holds the last quality shown, so the note fades out with its own text
  // instead of emptying first.
  const [shown, setShown] = useState(at)
  const [on, setOn] = useState(false)
  if (at !== null && at !== shown) setShown(at)
  const axis = shown === null ? null : AXES[shown]

  useLayoutEffect(() => {
    setOn(false)
    if (at === null) return undefined
    const radar = radarRef.current
    const note = noteRef.current
    const echo = echoRef.current
    const spot = spotRef.current
    const lab = radar?.querySelectorAll('.radar__label')[at]
    if (!radar || !note || !lab) return undefined
    const sec = radar.closest('#skills') || radar
    const rr = radar.getBoundingClientRect()
    const lr = lab.getBoundingClientRect()
    const sr = sec.getBoundingClientRect()
    const L = {
      l: lr.left - rr.left, r: lr.right - rr.left, t: lr.top - rr.top, b: lr.bottom - rr.top,
      cx: (lr.left + lr.right) / 2 - rr.left, cy: (lr.top + lr.bottom) / 2 - rr.top,
    }
    // Which side of the chart the label sits on: the note opens away from
    // the shape, to the right of the apex label.
    const side = L.cx < rr.width / 2 - 30 ? -1 : L.cx > rr.width / 2 + 30 ? 1 : 0
    const w = note.offsetWidth
    const h = note.offsetHeight
    let x
    let y
    if (side === 0) { x = L.r + 16; y = L.t - 6 }
    else if (side < 0) { x = L.r + 9 - w; y = L.b + 4 }
    else { x = L.l - 9; y = L.b + 4 }
    // Inside the section on both sides, and upward for the lower labels.
    x = Math.min(Math.max(x, sr.left - rr.left + 24), sr.right - rr.left - w - 24)
    if (lab.offsetTop > radar.offsetHeight * 0.55) y = lab.offsetTop - lab.offsetHeight / 2 - h - 10
    const maxT = sr.bottom - rr.top - h - 24
    const minT = sr.top - rr.top + 24
    if (y > maxT) y = Math.max(maxT, minT)
    note.style.left = `${x}px`
    note.style.top = `${y}px`
    spot.style.setProperty('--sx', `${L.cx + 20}px`)
    spot.style.setProperty('--sy', `${L.cy + 30}px`)
    // The name restarts its drift from this quality's side each time.
    echo.style.setProperty('--dx', `${side * 90}px`)
    echo.style.transition = 'none'
    void echo.offsetWidth
    echo.style.transition = ''
    const id = requestAnimationFrame(() => setOn(true))
    return () => cancelAnimationFrame(id)
  }, [at, radarRef])

  const live = on && at !== null
  const style = axis ? { '--ax': axis.color } : undefined
  const noteStyle = axis?.noteWidth ? { ...style, minWidth: `${axis.noteWidth}px` } : style
  return (
    <>
      <div ref={echoRef} className={`soft-echo${live ? ' is-on' : ''}`} style={style} aria-hidden="true">
        {axis?.label}
      </div>
      <div ref={spotRef} className={`soft-spot${live ? ' is-on' : ''}`} aria-hidden="true" />
      <div
        ref={noteRef}
        id="soft-note"
        className={`soft-note${live ? ' is-on' : ''}${axis?.id === 'communication' ? ' soft-note--stack' : ''}`}
        style={noteStyle}
        role="region"
        aria-live="polite"
        aria-label={axis ? `${axis.label} evidence` : undefined}
      >
        {axis && (
          <>
            <h3 className="soft-note__title">{axis.label}</h3>
            <b className="soft-note__fig">{axis.fig}</b>
            <span className="soft-note__cap">{axis.cap}</span>
            <span className="soft-note__tags">
              {axis.tags.map((t) => <span key={t}>{t}</span>)}
            </span>
            <p className="soft-note__head">{axis.head}</p>
            <p className="soft-note__body">
              <NoteText text={axis.body} />
            </p>
          </>
        )}
      </div>
    </>
  )
}
