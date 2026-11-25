import { useState } from 'react'
import { iconAt } from '../../data/tech.js'
import EmptySlot from '../sections/EmptySlot.jsx'

// The system as one clickable map. Each box opens a panel below it with what
// the part does, the decision behind it and the guardrail that keeps it safe.
const W = 165
const H = 66

const GLYPHS = {
  does: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4">
      <circle cx="8" cy="8" r="2.2" />
      <path d="M8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3.4 3.4l1.4 1.4M11.2 11.2l1.4 1.4M3.4 12.6l1.4-1.4M11.2 4.8l1.4-1.4" />
    </svg>
  ),
  decision: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4">
      <circle cx="4" cy="3.5" r="1.6" />
      <circle cx="4" cy="12.5" r="1.6" />
      <circle cx="12" cy="6" r="1.6" />
      <path d="M4 5.1v5.8M12 7.6c0 2.4-3 2.4-6.6 3.6" />
    </svg>
  ),
  guardrail: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4">
      <path d="M8 1.6 13 3.5v4c0 3.2-2.2 5.6-5 6.9-2.8-1.3-5-3.7-5-6.9v-4z" />
      <path d="m5.8 8 1.6 1.6 3-3.2" />
    </svg>
  ),
}

const CARDS = [
  ['does', 'What it does'],
  ['decision', 'Decision'],
  ['guardrail', 'Guardrail'],
]

// The browser has no vendor logo, so it gets a drawn globe.
function MapGlyph({ x, y }) {
  const cx = x + 6.5
  const cy = y + 6.5
  return (
    <g className="gl">
      <circle cx={cx} cy={cy} r={5.5} />
      <ellipse cx={cx} cy={cy} rx={2.31} ry={5.5} />
      <path d={`M${x + 1} ${cy}H${x + 12}`} />
    </g>
  )
}

function Node({ node, selected, onSelect }) {
  const { x, y } = node
  return (
    <g
      className={`n${selected ? ' sel' : ''}`}
      data-k={node.id}
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      aria-label={`${node.title}, ${node.sub}`}
      onClick={() => onSelect(node.id)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onSelect(node.id)
        }
      }}
    >
      <rect x={x} y={y} width={W} height={H} rx="4" />
      {node.icon ? (
        <image href={iconAt(node.icon)} x={x + 12} y={y + 8.5} width="13" height="13" className="ic" />
      ) : (
        <MapGlyph x={x + 12} y={y + 8.5} />
      )}
      <text className="pv" x={x + 30} y={y + 18}>
        {node.provider}
      </text>
      <text className="t" x={x + 12} y={y + 37}>
        {node.title}
      </text>
      <text className="s" x={x + 12} y={y + 54}>
        {node.sub}
      </text>
    </g>
  )
}

function Inspector({ node, status }) {
  return (
    <div className="insp iv i2 ta t1">
      <div className="head">
        <span className="logo">
          {node.icon ? (
            <img src={iconAt(node.icon)} alt="" />
          ) : (
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3">
              <circle cx="8" cy="8" r="6.2" />
              <path d="M1.8 8h12.4M8 1.8c2 2 2 10.4 0 12.4M8 1.8c-2 2-2 10.4 0 12.4" />
            </svg>
          )}
        </span>
        <div>
          <div className="pv">{node.provider}</div>
          <div className="ttl">{node.title}</div>
          <div className="sub">{node.sub}</div>
        </div>
        <span className="plz">{status}</span>
      </div>
      <div className="icards">
        {CARDS.map(([key, label], i) => (
          <div className={`cd t${i + 1}`} key={key}>
            <span className={`gl g${i + 1}`}>{GLYPHS[key]}</span>
            <div>
              <div className={`k c${i + 1}`}>{label}</div>
              <p>{node[key]}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function WorkflowMapSection({ project }) {
  const map = project.workflowMap
  const [selectedId, setSelectedId] = useState(map.nodes[0]?.id)
  const selected = map.nodes.find((node) => node.id === selectedId)

  if (!selected) return <EmptySlot>No workflow map added yet.</EmptySlot>

  return (
    <div className="crcw crcw--body">
      <p className="lede">
        Select any part of the system to see what it does. The panel also shows the decision behind
        it and the guardrail that keeps it safe.
      </p>
      <div className="map mv m1 ta">
        <svg viewBox="0 0 970 395" role="group" aria-label="Workflow map">
          <defs>
            <marker id="crc-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto">
              <path d="M0 0L8 4L0 8z" fill="var(--text-secondary)" />
            </marker>
          </defs>
          {map.lanes.map((lane) => (
            <text className="rl" x={lane.x} y={lane.y} key={lane.text}>
              {lane.text}
            </text>
          ))}
          {map.edges.map((edge) => (
            <g key={edge.d}>
              <path className={`e${edge.dash ? ' d' : ''}`} d={edge.d} markerEnd="url(#crc-arrow)" />
              {edge.label && (
                <text className="el" x={edge.lx} y={edge.ly}>
                  {edge.label}
                </text>
              )}
            </g>
          ))}
          {map.nodes.map((node) => (
            <Node key={node.id} node={node} selected={node.id === selectedId} onSelect={setSelectedId} />
          ))}
        </svg>
      </div>
      {/* Keyed by the box, so the panel remounts and its cards rise in again. */}
      <Inspector key={selected.id} node={selected} status={map.status} />
      <p className="hint">Select a box in the map to inspect it.</p>
    </div>
  )
}
