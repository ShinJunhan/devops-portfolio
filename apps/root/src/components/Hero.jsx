import { useEffect, useRef, useState } from 'react'
import HeroNetwork from './HeroNetwork.jsx'

// The career path builds itself one role at a time: the dot pops in, the
// year label counts up while enlarged, the title rises and its marker
// sweeps, the sentence fades in, then the line grows down to the next role.
const FIRST_ROLE = 1.15 // seconds, when the first role starts
const ROLE_GAP = 1.45 // seconds between roles
const COUNT_DELAY = 0.1 // seconds after a role starts, when its years count
const COUNT_DURATION = 1100 // ms

const ROLES = [
  {
    years: 8,
    plus: true,
    unit: 'years',
    title: 'Educator.',
    tone: 'teacher',
    lines: [
      'I spent over eight years teaching, and I learned how to earn the trust of students and parents while helping each student grow at their own pace.',
    ],
  },
  {
    years: 3,
    unit: 'years',
    title: 'Senior Public-Private Operations Manager.',
    tone: 'ops',
    lines: [
      'I managed a ~1.4 billion KRW annual budget from government and private funders and delivered 12 program cycles to 790+ students.',
    ],
  },
  {
    label: 'Now',
    title: 'Cloud/DevOps Engineer.',
    tone: 'cloud',
    now: true,
    lines: [
      'Along the way, I realized that I loved the systems working quietly underneath most.',
      'Today I design secure, cost-aware AWS infrastructure with code, containers, and automated pipelines, and I am seeking a Cloud/DevOps role.',
    ],
  },
]

const NAME = 'Junhan Shin'

function reducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

// Counts up in whole steps, so "3" visibly passes through 0, 1, 2, 3.
function YearCount({ to, plus, delay }) {
  const [shown, setShown] = useState(() => (reducedMotion() ? to : 0))
  const [done, setDone] = useState(reducedMotion)

  useEffect(() => {
    if (reducedMotion()) return undefined
    let raf = 0
    const start = performance.now() + delay
    const tick = (now) => {
      const p = Math.min(1, Math.max(0, (now - start) / COUNT_DURATION))
      setShown(Math.min(to, Math.floor(p * (to + 1))))
      if (p < 1) raf = requestAnimationFrame(tick)
      else setDone(true)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [to, delay])

  return (
    <>
      {/* Screen readers hear the final figure, not the count. */}
      <span aria-hidden="true">{done && plus ? `${to}+` : shown}</span>
      <span className="sr-only">{plus ? `${to}+` : to}</span>
    </>
  )
}

export default function Hero() {
  const ref = useRef(null)

  const toAbout = () => {
    const target = document.getElementById('about') || document.getElementById('main-content')
    target?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' })
  }

  return (
    <section id="home" className="hero" ref={ref}>
      <HeroNetwork hostRef={ref} />

      <div className="hero__inner">
        <p className="hero__hi" data-net-avoid>Hi, I'm</p>
        <h1 className="hero__name" data-net-avoid aria-label={NAME}>
          {[...NAME].map((ch, n) => (ch === ' ' ? ' ' : (
            <span key={n} aria-hidden="true" style={{ '--n': n }}>{ch}</span>
          )))}
        </h1>

        <ol className="hero__path">
          {ROLES.map((role, i) => {
            const t = FIRST_ROLE + i * ROLE_GAP
            return (
              <li key={role.title} className={`hero__role hero__role--${role.tone}`} style={{ '--t': `${t}s` }}>
                {i > 0 && <span className="hero__wire" aria-hidden="true" />}
                <span className={`hero__dot${role.now ? ' hero__dot--now' : ''}`} aria-hidden="true" />
                <span className={`hero__years${role.years ? ' hero__years--count' : ''}`} data-net-avoid>
                  {role.years ? (
                    <>
                      <YearCount to={role.years} plus={role.plus} delay={(t + COUNT_DELAY) * 1000} /> {role.unit}
                    </>
                  ) : role.label}
                </span>
                <h2 className="hero__title" data-net-avoid>
                  <span className="hero__mark">{role.title}</span>
                </h2>
                <p className={`hero__line${role.now ? ' hero__line--now' : ''}`}>
                  {role.lines.map((line) => (
                    <span key={line} data-net-avoid>{line}</span>
                  ))}
                </p>
              </li>
            )
          })}
        </ol>
      </div>

      <button type="button" className="hero__cue" data-net-avoid onClick={toAbout}>
        About Me <span aria-hidden="true">↓</span>
      </button>
    </section>
  )
}
