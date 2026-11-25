import { useState } from 'react'
import { Check } from './text.jsx'
import EmptySlot from '../sections/EmptySlot.jsx'

// The 16 challenge steps as a board of to-do cards, one column per layer, with
// a table view of the same list.
const LABELS = { standard: 'Standard', 'free-tier': 'Free-tier pick', upgraded: 'Upgraded' }

const num = (i) => String(i + 1).padStart(2, '0')

function BoardIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
      <rect x="1.5" y="2.5" width="3.5" height="11" rx="1" />
      <rect x="6.25" y="2.5" width="3.5" height="7" rx="1" />
      <rect x="11" y="2.5" width="3.5" height="9" rx="1" />
    </svg>
  )
}

function TableIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
      <rect x="1.5" y="2.5" width="13" height="11" rx="1" />
      <path d="M1.5 6.5h13M1.5 10h13M6 6.5v7" />
    </svg>
  )
}

// Standard keeps the emerald pill. A free-tier pick and the upgraded exam
// both changed something, so they share the blue one.
function StatusPill({ step }) {
  return (
    <span className={`pill ${step.change === 'standard' ? 'Kept' : 'Adapted'} dot`}>
      {LABELS[step.change]}
    </span>
  )
}

function Card({ step, index }) {
  const done = step.done ?? []
  return (
    <div className="ncard">
      <div className="tt">
        <small>{num(index)}</small>
        {step.name}
      </div>
      <div className="t-st">
        <StatusPill step={step} />
      </div>
      <ul className="t-arr">
        {step.todos.map((todo, j) => {
          const finished = done.includes(j)
          return (
            <li key={todo} className={finished ? 'dn' : ''}>
              <i>{finished ? <Check /> : j ? '→' : '›'}</i>
              <span>{todo}</span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export default function RequirementsSection({ project }) {
  const [view, setView] = useState('board')
  const { layers, steps } = project.requirements
  const count = (change) => steps.filter((step) => step.change === change).length

  if (steps.length === 0) return <EmptySlot>No challenge requirements added yet.</EmptySlot>

  return (
    <div className="crcn">
      <div className="db">
        <div className="dbh">
          <div className="views" role="group" aria-label="View">
            <button type="button" className={view === 'board' ? 'on' : ''} aria-pressed={view === 'board'} onClick={() => setView('board')}>
              <BoardIcon />
              Board
            </button>
            <button type="button" className={view === 'table' ? 'on' : ''} aria-pressed={view === 'table'} onClick={() => setView('table')}>
              <TableIcon />
              Table
            </button>
          </div>
          <div className="meta">
            <span>{steps.length} steps</span>
            <span>{count('standard')} standard</span>
            <span>{count('free-tier')} free-tier picks</span>
            <span>{count('upgraded')} upgraded</span>
          </div>
        </div>

        {view === 'board' ? (
          <div className="board">
            {layers.map((layer, li) => {
              const items = steps.map((step, i) => [step, i]).filter(([step]) => step.layer === li)
              return (
                <div className="col" key={layer}>
                  <div className="colh">
                    <span className={`pill L${li}`}>{layer}</span>
                    <span>{items.length}</span>
                  </div>
                  {items.map(([step, i]) => (
                    <Card key={step.name} step={step} index={i} />
                  ))}
                </div>
              )
            })}
          </div>
        ) : (
          <div className="tw">
            <table className="tbl">
              <thead>
                <tr>
                  <th>Step</th>
                  <th>Layer</th>
                  <th>Status</th>
                  <th>To do</th>
                </tr>
              </thead>
              <tbody>
                {steps.map((step) => (
                  <tr key={step.name}>
                    <td>{step.name}</td>
                    <td>
                      <span className={`pill L${step.layer}`}>{layers[step.layer]}</span>
                    </td>
                    <td>
                      <StatusPill step={step} />
                    </td>
                    <td>
                      <ul>
                        {step.todos.map((todo) => (
                          <li key={todo}>{todo}</li>
                        ))}
                      </ul>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
