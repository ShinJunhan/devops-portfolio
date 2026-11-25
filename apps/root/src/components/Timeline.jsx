import { useRef, useState } from 'react'
import { motion, useReducedMotion, useInView } from 'framer-motion'
import SkillsHoneycomb from './SkillsHoneycomb.jsx'
import SoftSkills from './SoftSkills.jsx'
import { BandReveal } from './bandReveal.js'
import AboutSection from './AboutSection.jsx'
import ProjectsSection from './ProjectsSection.jsx'
import SkillsNetwork from './SkillsNetwork.jsx'
import useRevealOnce from './useRevealOnce.js'

// The two views the Skills section holds, each with the end of the sentence
// "My skills cover ..." that the separator tag reads while it is on show.
const SKILL_VIEWS = [
  { id: 'technical', label: 'Technical skills', word: 'technical', cover: 'what I build with' },
  { id: 'soft', label: 'Soft skills', word: 'soft', cover: 'how I work with people' },
]

// The toggle lands first and the view it governs follows, rather than the
// two arriving on top of each other.
const SWITCH_LEAD = 0.18

// "technical" and "soft" either side of a small track that fills with the
// chosen side's color. The track is a shortcut to the other side; the two
// words are the real tabs.
function SkillsToggle({ value, onChange }) {
  // Roving tabindex: the toggle is a single tab stop, and the arrows move
  // between the views, which is how a tablist is expected to behave.
  function onKeyDown(e) {
    const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!dir) return
    e.preventDefault()
    const i = SKILL_VIEWS.findIndex((v) => v.id === value)
    const next = SKILL_VIEWS[(i + dir + SKILL_VIEWS.length) % SKILL_VIEWS.length]
    onChange(next.id)
    document.getElementById(`skills-tab-${next.id}`)?.focus()
  }
  const other = SKILL_VIEWS.find((v) => v.id !== value).id

  return (
    <div className="skills-toggle" role="tablist" aria-label="Skills view" onKeyDown={onKeyDown}>
      {SKILL_VIEWS.map((v, i) => {
        const on = v.id === value
        return [
          i === 1 && (
            <button
              key="track"
              type="button"
              className="skills-toggle__track"
              tabIndex={-1}
              aria-hidden="true"
              onClick={() => onChange(other)}
            />
          ),
          <button
            key={v.id}
            id={`skills-tab-${v.id}`}
            type="button"
            role="tab"
            aria-selected={on}
            aria-controls="skills-panel"
            aria-label={v.label}
            tabIndex={on ? 0 : -1}
            className={`skills-toggle__word skills-toggle__word--${v.id}${on ? ' skills-toggle__word--on' : ''}`}
            onClick={() => onChange(v.id)}
          >
            {v.word}
            {/* Kept for its height only, so the word sits where it was
                approved; the sentence itself reads in the tag above. */}
            <span className="skills-toggle__cap" aria-hidden="true">{v.cover}</span>
          </button>,
        ]
      })}
    </div>
  )
}

// The Skills section: a vertical "Skills." down the left, the view toggle on
// a cable that drops from the separator above, and the chosen view below it.
// Both views share one height, so switching never moves the page.
function SkillsBand() {
  const ref = useRef(null)
  const reduceMotion = useReducedMotion()
  const inView = useInView(ref, { once: true, amount: 0.3 })
  const reveal = useRevealOnce(ref)
  const [view, setView] = useState(SKILL_VIEWS[0].id)
  // The first view rides the band's reveal. Anything opened after that is a
  // direct answer to a click, and replaying that wait would just read as a
  // dead panel.
  const [switched, setSwitched] = useState(false)
  const viewDelay = switched ? 0 : SWITCH_LEAD
  const current = SKILL_VIEWS.find((v) => v.id === view)

  function pick(id) {
    setSwitched(true)
    setView(id)
  }

  return (
    <section ref={ref} id="skills" className="band skills-band" data-view={view} data-reveal={reveal}>
      <SkillsNetwork hostRef={ref} />
      <p className="skills-tag">
        My skills cover{'  '}<b>{current.cover}</b>
      </p>
      <div className="skills-band__inner">
        <div className="skills-word">
          <div className="skills-mark" aria-hidden="true">
            <b>03</b>
            <span>Skills</span>
          </div>
          <h2 className="skills-word__title">
            Skills<i aria-hidden="true">.</i>
          </h2>
        </div>
        <motion.div
          className="skills-band__toggle"
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: reduceMotion ? 0 : 0.4, ease: 'easeOut' }}
        >
          <SkillsToggle value={view} onChange={pick} />
        </motion.div>
        {/* Swapped rather than hidden: only the chosen view is ever mounted,
            and it plays its own entrance on the way in. */}
        <div className="skills-view" id="skills-panel" role="tabpanel" aria-labelledby={`skills-tab-${view}`}>
          <BandReveal.Provider value={inView}>
            {view === 'technical' ? (
              <SkillsHoneycomb baseDelay={viewDelay} />
            ) : (
              <SoftSkills baseDelay={viewDelay} />
            )}
          </BandReveal.Provider>
        </div>
      </div>
    </section>
  )
}

export default function Timeline() {
  return (
    <>
      <AboutSection />

      <ProjectsSection />

      <SkillsBand />
    </>
  )
}
