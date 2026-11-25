import { useEffect, useState } from 'react'
import { Auto, Check, Chevron, CommandBlock, FileGlyph, FolderGlyph, Inline } from './text.jsx'
import EmptySlot from '../sections/EmptySlot.jsx'

// The build checklist: a rail of phases, the open phase's tasks split into
// To do and Completed, and a log of everything finished.
//
// The published list of finished tasks is `buildProgress.done` in
// projects.js. A visitor can tick boxes, and the page forgets them on reload.
// On localhost the page opens in a local edit mode instead: ticks are kept in
// this browser, and a button copies them out in the shape projects.js takes.
const MODE_KEY = 'crc-dev-mode'
// Ticks are kept per page, so two checklists never share one list.
const doneKey = (slug) => `crc-dev-done:${slug}`

const isLocal = () =>
  typeof window !== 'undefined' && /^(localhost|127\.0\.0\.1|\[::1\])$/.test(window.location.hostname)

const thisMonth = () => new Date().toLocaleString('en-US', { month: 'short', year: 'numeric' })

const indexesIn = (tasks, phase) => tasks.map((task, i) => [task, i]).filter(([task]) => task.phase === phase).map(([, i]) => i)

function readStored(key, published) {
  try {
    const stored = JSON.parse(window.localStorage.getItem(key) ?? 'null')
    return Array.isArray(stored) ? stored : published
  } catch {
    return published
  }
}

function readMode() {
  try {
    return window.localStorage.getItem(MODE_KEY)
  } catch {
    return null
  }
}

function store(key, value) {
  try {
    if (value === null) window.localStorage.removeItem(key)
    else window.localStorage.setItem(key, value)
  } catch {
    // Private windows can refuse storage. The ticks still work for the visit.
  }
}

// Groups the files by folder, the way the Explorer shows them.
function FileList({ files }) {
  const groups = new Map()
  for (const path of files) {
    const isDir = path.endsWith('/')
    const parts = path.replace(/\/$/, '').split('/')
    const name = parts.pop() + (isDir ? '/' : '')
    const dir = parts.join('/')
    if (!groups.has(dir)) groups.set(dir, [])
    groups.get(dir).push({ name, isDir })
  }
  return (
    <div className="gf">
      <div className="gf-k">Files for this step</div>
      <div className="fp fp2">
        {[...groups].map(([dir, entries]) => (
          <div className="g" key={dir || '.'}>
            {dir && (
              <div className="gd">
                <FolderGlyph />
                {dir}/
              </div>
            )}
            <ul>
              {entries.map((entry) => (
                <li key={entry.name} className={dir ? 'in' : ''}>
                  {entry.isDir ? <FolderGlyph /> : <FileGlyph />}
                  {entry.name}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}

function Step({ step, n }) {
  return (
    <div className="st">
      <i>{n}</i>
      <div>
        <details className="hd-st">
          <summary>
            <span>
              <Auto text={step.text} />
            </span>
            <Chevron />
          </summary>
          {step.why && (
            <p className="hx-why">
              <Auto text={step.why} />
            </p>
          )}
          {step.details?.length > 0 && (
            <ul className="hd-sub">
              {step.details.map((line) => (
                <li key={line}>
                  <Auto text={line} />
                </li>
              ))}
            </ul>
          )}
          <CommandBlock lines={step.commands} />
          <CommandBlock lines={step.code} code />
        </details>
      </div>
    </div>
  )
}

function HowTo({ task }) {
  return (
    <details className="hb-d hc hc5 hdx g2">
      <summary>
        <Chevron />
        How to do it<em>{task.steps.length} steps</em>
      </summary>
      <div className="hc-in hb-two">
        <div className="hb-k">Steps</div>
        <p className="hx-intro">
          <Auto text={task.action} />
        </p>
        {task.files ? (
          <FileList files={task.files} />
        ) : (
          <p className="gf-none">
            <Auto text={task.noFiles} />
          </p>
        )}
        <div className="hb-tl">
          {task.steps.map((step, j) => (
            <Step key={j} step={step} n={j + 1} />
          ))}
          {task.key && (
            <div className="st hx-keyst">
              <i>★</i>
              <div>
                <b>Key point</b>
                <span>
                  <Auto text={task.key} />
                </span>
              </div>
            </div>
          )}
          <div className="st fin">
            <i>
              <Check />
            </i>
            <div>
              <b>Done when</b>
              <span>
                <Inline text={task.doneWhen} />
              </span>
            </div>
          </div>
        </div>
      </div>
    </details>
  )
}

function BeforeStarting({ items }) {
  return (
    <div className="gpre-wrap">
      <details className="hb-d hc hc5 hdx g2 gpre">
        <summary>
          <Chevron />
          Before starting<em>{items.length} steps</em>
        </summary>
        <div className="hc-in hb-two">
          <div className="hb-k">Tools and accounts</div>
          <p className="hx-intro">I set these up once before the first task.</p>
          <div className="hb-tl">
            {items.map((item, j) => (
              <div className="st" key={item.text}>
                <i>{j + 1}</i>
                <div>
                  <details className="hd-st">
                    <summary>
                      <span>
                        <Auto text={item.text} />
                      </span>
                      <Chevron />
                    </summary>
                    {item.why && (
                      <p className="hx-why">
                        <Auto text={item.why} />
                      </p>
                    )}
                    <CommandBlock lines={item.commands} />
                  </details>
                </div>
              </div>
            ))}
          </div>
        </div>
      </details>
    </div>
  )
}

// A tick that can be clicked or toggled from the keyboard. Inside a log row it
// sits in a <summary>, so the click must not also open the row.
function Tick({ done, label, onToggle }) {
  return (
    <span
      className={done ? 'ok okt' : 'cb'}
      role="checkbox"
      aria-checked={done}
      aria-label={label}
      tabIndex={0}
      onClick={(event) => {
        event.preventDefault()
        onToggle()
      }}
      onKeyDown={(event) => {
        if (event.key === ' ' || event.key === 'Enter') {
          event.preventDefault()
          onToggle()
        }
      }}
    />
  )
}

const plain = (text) => text.replace(/`/g, '')

function TaskCard({ task, done, label, onToggle }) {
  return (
    <div className="lc">
      <div className="top">
        <Tick done={done} label={plain(task.title)} onToggle={onToggle} />
        <span>
          <Inline text={task.title} />
        </span>
      </div>
      <div className="ck">
        <Inline text={task.doneWhen} />
      </div>
      <HowTo task={task} />
      {!done && task.codeWritten && <span className="tagc">Code written</span>}
      {done && (
        <div className="meta2">
          <span className="dd">{label ? `Done ${label}` : 'Done'}</span>
        </div>
      )}
    </div>
  )
}

function DevBar({ changes, onCopy, onReset, onExit }) {
  const [copied, setCopied] = useState(null)
  return (
    <div className="crc-dev">
      <span className="k">Local edit mode</span>
      <span className="t">
        {changes ? (
          <b>
            {changes} change{changes > 1 ? 's' : ''}
          </b>
        ) : null}
        {changes ? ' from the published list. ' : 'Matches the published list. '}
        Checks here stay in this browser. Copy the list into projects.js to publish.
      </span>
      <button
        type="button"
        className="p"
        onClick={async () => {
          setCopied((await onCopy()) ? 'Copied' : 'Copy failed')
          setTimeout(() => setCopied(null), 1400)
        }}
      >
        {copied ?? 'Copy for projects.js'}
      </button>
      <button type="button" onClick={onReset}>
        Reset to published
      </button>
      <button type="button" className="x" title="Exit edit mode" aria-label="Exit edit mode" onClick={onExit}>
        ✕
      </button>
    </div>
  )
}

export default function BuildProgressSection({ project }) {
  const { phases, tasks, before } = project.buildProgress
  const published = project.buildProgress.done ?? []
  const tasksIn = (phase) => indexesIn(tasks, phase)
  const local = isLocal()
  const storeKey = doneKey(project.slug)
  const [editing, setEditing] = useState(() => local && readMode() !== 'off')
  // [task index, month label] pairs, in the order they were finished.
  const [entries, setEntries] = useState(() => (editing ? readStored(storeKey, published) : published))

  const done = new Map(entries)
  const open = (phase) => tasksIn(phase).filter((i) => !done.has(i))
  const finished = (phase) => tasksIn(phase).filter((i) => done.has(i))
  const nextPhase = phases.findIndex((_, phase) => open(phase).length > 0)
  const [rail, setRail] = useState(() => Math.max(nextPhase, 0))

  // Edit mode keeps every change. Outside it nothing is written anywhere.
  useEffect(() => {
    if (editing) store(storeKey, JSON.stringify([...entries].sort((a, b) => a[0] - b[0])))
  }, [editing, entries, storeKey])

  const toggle = (i) =>
    setEntries((current) =>
      current.some(([k]) => k === i) ? current.filter(([k]) => k !== i) : [...current, [i, thisMonth()]]
    )

  const setPhase = (phase, value) => {
    const isPublished = new Set(published.map(([k]) => k))
    setEntries((current) => {
      const have = new Set(current.map(([k]) => k))
      if (value) return [...current, ...tasksIn(phase).filter((i) => !have.has(i)).map((i) => [i, thisMonth()])]
      return current.filter(([k]) => !(tasksIn(phase).includes(k) && !isPublished.has(k)))
    })
  }

  const status = (phase) => {
    if (open(phase).length === 0) {
      const last = finished(phase).at(-1)
      const label = done.get(last)
      return ['d', label ? `Done ${label}` : 'Done']
    }
    if (phase === nextPhase) return ['n', finished(phase).length ? 'In progress' : 'Next']
    return ['p', 'Planned']
  }

  const publishedSet = new Set(published.map(([k]) => k))
  const changes = new Set([...done.keys(), ...publishedSet]).size - [...done.keys()].filter((k) => publishedSet.has(k)).length
  const snippet = () =>
    'done: [' +
    [...entries]
      .sort((a, b) => a[0] - b[0])
      .map(([i, label]) => `[${i}, '${label}']`)
      .join(', ') +
    '],'

  if (tasks.length === 0) return <EmptySlot>No build checklist added yet.</EmptySlot>

  const phaseIds = tasksIn(rail)
  const phaseState = phaseIds.every((i) => done.has(i)) ? 'on' : phaseIds.some((i) => done.has(i)) ? 'part' : ''
  const [paneKind, paneLabel] = status(rail)
  const log = [...entries].reverse()

  return (
    <div className="crcn">
      <p className="lede">
        This section is the checklist for the build and the record of finished work. A task counts
        as done once its check passes on the deployed system.
      </p>

      {editing && (
        <DevBar
          changes={changes}
          onCopy={async () => {
            try {
              await navigator.clipboard.writeText(snippet())
              return true
            } catch {
              return false
            }
          }}
          onReset={() => {
            store(storeKey, null)
            setEntries(published)
          }}
          onExit={() => {
            store(MODE_KEY, 'off')
            setEditing(false)
            setEntries(published)
          }}
        />
      )}

      <div className="db bp hb-c5">
        <div className="ov">
          <span className="bar">
            <i style={{ width: `${(done.size / tasks.length) * 100}%` }} />
          </span>
          <span>
            {done.size} of {tasks.length} done
          </span>
        </div>

        <BeforeStarting items={before} />

        <div className="tp">
          <div className="phs">
            {phases.map((phase, j) => {
              const [kind, label] = status(j)
              return (
                <button
                  type="button"
                  key={phase.name}
                  className={`ph ${kind}${rail === j ? ' sel' : ''}`}
                  aria-pressed={rail === j}
                  onClick={() => setRail(j)}
                >
                  <span className="nm">
                    <span className="dl">{label}</span>
                    <span>{phase.name}</span>
                  </span>
                  <span className="cnt">
                    {finished(j).length}/{tasksIn(j).length}
                  </span>
                </button>
              )
            })}
          </div>

          <div className="pane">
            <div className="hd">
              <h4>{phases[rail].name}</h4>
              <span className={`stp ${paneKind}`}>{paneLabel}</span>
            </div>
            <p className="sub">
              {finished(rail).length} of {phaseIds.length} done
            </p>
            {editing && (
              <button type="button" className="crc-hc" onClick={() => setPhase(rail, phaseState !== 'on')}>
                <i className={phaseState} />
                Every task in this phase
              </button>
            )}
            <div className="kb">
              <div className="kc t">
                <div className="kh">
                  <span className="pill Open">To do</span>
                  <span>{open(rail).length}</span>
                </div>
                {open(rail).length ? (
                  open(rail).map((i) => <TaskCard key={i} task={tasks[i]} done={false} onToggle={() => toggle(i)} />)
                ) : (
                  <div className="empty">Nothing left.</div>
                )}
              </div>
              <div className="kc c">
                <div className="kh">
                  <span className="pill Kept">Completed</span>
                  <span>{finished(rail).length}</span>
                </div>
                {finished(rail).length ? (
                  finished(rail).map((i) => (
                    <TaskCard key={i} task={tasks[i]} done label={done.get(i)} onToggle={() => toggle(i)} />
                  ))
                ) : (
                  <div className="empty">Nothing yet.</div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="arc">
          <h5>
            <span>Build log</span>
            <span>{done.size} completed</span>
          </h5>
          {nextPhase >= 0 && (
            <div className="nx">
              <span className="dt">Next up</span>
              <span>
                <Inline text={tasks[open(nextPhase)[0]].title} />
              </span>
              <span className={`pill L${phases[nextPhase].layer}`}>{phases[nextPhase].name}</span>
            </div>
          )}
          {log.length > 0 && (
            <div className="crc-lh">
              <span />
              <span>Task</span>
              <span>Phase</span>
              <span>Completed</span>
            </div>
          )}
          {log.map(([i, label]) => {
            const task = tasks[i]
            const phase = phases[task.phase]
            return (
              <details className="ac" key={i}>
                <summary>
                  <Tick done label={plain(task.title)} onToggle={() => toggle(i)} />
                  <span>
                    <Inline text={task.title} />
                  </span>
                  <span className={`pill L${phase.layer}`}>{phase.name}</span>
                  <span className="dd">{label}</span>
                </summary>
                <div className="body">
                  Done when: <Inline text={task.doneWhen} />
                </div>
              </details>
            )
          })}
        </div>
      </div>

      {local && !editing && (
        <button
          type="button"
          className="crc-devchip"
          onClick={() => {
            store(MODE_KEY, 'on')
            setEditing(true)
            setEntries(readStored(storeKey, published))
          }}
        >
          Local edit mode
        </button>
      )}
    </div>
  )
}
