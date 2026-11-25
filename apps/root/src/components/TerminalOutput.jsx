import { useState } from 'react'

// Styled rendering for the terminal's command output. The text itself still
// lives in COMMANDS in TerminalPopup.jsx and is never rewritten here: each
// formatter only splits that text into labelled pieces (a title and its
// dates, a category and its items) and gives each piece its own colour and
// size. Anything a formatter can't parse falls back to the plain text, so a
// later edit to COMMANDS can change the layout but can never lose words.

// One colour per position for outputs that list categories, so neighbouring
// groups never share a colour.
const SERIES = ['sky', 'mint', 'amber', 'rose', 'lilac', 'cyan']

const LEVEL_TONE = { Native: 'mint', Fluent: 'sky', Intermediate: 'amber' }

// Splits a list on commas that sit outside parentheses, so
// "AWS (EC2, S3, VPC)" stays one item.
function splitItems(text) {
  const out = []
  let depth = 0
  let cur = ''
  for (const ch of text) {
    if (ch === '(') depth++
    if (ch === ')') depth--
    if (ch === ',' && depth === 0) {
      out.push(cur.trim())
      cur = ''
    } else {
      cur += ch
    }
  }
  if (cur.trim()) out.push(cur.trim())
  return out
}

const joinLines = (text) => text.split('\n').join(' ')

// The "Type ..." footer lines: each quoted command is picked out in the flag
// colour so the reader can see what to type.
export function Hint({ text }) {
  const parts = text.split(/("[^"]+")/)
  return (
    <div className="tout-hint">
      {parts.map((part, i) =>
        part.startsWith('"') ? (
          <span key={i}>
            "<code>{part.slice(1, -1)}</code>"
          </span>
        ) : (
          part
        ),
      )}
    </div>
  )
}

function Chips({ items, tone = 'sky' }) {
  return (
    <div className={`tout-chips tout-tone-${tone}`}>
      {items.map((item) => (
        <span key={item}>{item}</span>
      ))}
    </div>
  )
}

function Label({ children }) {
  return <div className="tout-label">{children}</div>
}

function CopyButton({ value }) {
  const [copied, setCopied] = useState(false)
  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), 1400)
    } catch {
      // Clipboard can be refused (an insecure origin, an embedded view). The
      // value is plain selectable text beside the button either way.
    }
  }
  return (
    <button type="button" className="tout-copy" onClick={copy}>
      {copied ? 'copied' : 'copy'}
    </button>
  )
}

function whoami(text) {
  const plain = joinLines(text)
  // Emphasis is applied to phrases already in the paragraph; the heading
  // above it restates the name and role the paragraph opens with.
  const marks = ['Junhan Shin', 'Cloud/DevOps Engineer', '10+', 'Information and Statistics', 'Computer Science and Engineering']
  const pattern = new RegExp(`(${marks.map((m) => m.replace(/[+/]/g, '\\$&')).join('|')})`)
  return (
    <div className="tout-whoami">
      <div className="tout-name">Junhan Shin</div>
      <div className="tout-role">Cloud/DevOps Engineer</div>
      <p>
        {plain.split(pattern).map((part, i) =>
          part === '10+' ? (
            <span key={i} className="tout-num">{part}</span>
          ) : marks.includes(part) ? (
            <b key={i}>{part}</b>
          ) : (
            part
          ),
        )}
      </p>
    </div>
  )
}

function experience(text) {
  const lines = text.split('\n')
  const hintAt = lines.findIndex((l) => l.startsWith('Type'))
  const body = hintAt === -1 ? lines : lines.slice(0, hintAt)
  let first = true
  return (
    <>
      <dl className="tout-rows">
        {body.map((line, i) => {
          if (!line) return <div key={i} className="tout-gap" />
          const m = line.match(/^(.*) \((.+)\)$/)
          if (!m) return <div key={i} className="tout-org">{line}</div>
          const isFirst = first
          first = false
          return (
            <div key={i} className="tout-row">
              <dt className={isFirst ? 'is-now' : undefined}>{m[1]}</dt>
              <dd>{m[2]}</dd>
            </div>
          )
        })}
      </dl>
      {hintAt !== -1 && <Hint text={lines.slice(hintAt).join(' ')} />}
    </>
  )
}

function schoolLine(line) {
  const m = line.match(/^(.*), (Class of \d{4})$/)
  return m ? (
    <>
      <span>{m[1]}</span>
      <span className="tout-year">{m[2]}</span>
    </>
  ) : (
    <span>{line}</span>
  )
}

function education(text) {
  const blocks = text.split('\n--\n')
  const hint = blocks.pop()
  return (
    <>
      <div className="tout-stack">
        {blocks.map((block) => {
          const [title, school] = block.split('\n')
          if (school) {
            return (
              <div key={block} className="tout-card">
                <b>{title}</b>
                <div className="tout-card__sub">{schoolLine(school)}</div>
              </div>
            )
          }
          // A one-line entry ("Shintanjin High School, Class of 2009").
          const m = title.match(/^(.*), (Class of \d{4})$/)
          return (
            <div key={block} className="tout-card">
              <b>{m ? m[1] : title}</b>
              {m && (
                <div className="tout-card__sub">
                  <span className="tout-year">{m[2]}</span>
                </div>
              )}
            </div>
          )
        })}
      </div>
      <Hint text={hint} />
    </>
  )
}

function coursework(text) {
  return splitItems(joinLines(text).replace(/^Relevant coursework: /, '').replace(/\.$/, ''))
}

function educationCollege(text) {
  const [top, course] = text.split('\n\n')
  return (
    <>
      <dl className="tout-kv">
        {top.split('\n').map((line) => {
          const m = line.match(/^([A-Za-z]+): (.*)$/)
          return m ? (
            <div key={line}>
              <dt>{m[1]}</dt>
              <dd className={m[1] === 'GPA' ? 'is-figure' : undefined}>{m[2]}</dd>
            </div>
          ) : (
            <div key={line}>
              <dt />
              <dd>{line}</dd>
            </div>
          )
        })}
      </dl>
      {course && (
        <div className="tout-block">
          <Label>Relevant coursework</Label>
          <Chips items={coursework(course)} tone="lilac" />
        </div>
      )}
    </>
  )
}

function educationLatest(text) {
  const [top, course] = text.split('\n\n')
  const [title, ...rest] = top.split('\n')
  return (
    <>
      <div className="tout-card">
        <b>{title}</b>
        {rest.map((line, i) => (
          <div key={line} className={`tout-card__sub${i === rest.length - 1 ? ' tout-year' : ''}`}>
            {line}
          </div>
        ))}
      </div>
      {course && (
        <div className="tout-block">
          <Label>Relevant coursework</Label>
          <Chips items={coursework(course)} tone="mint" />
        </div>
      )}
    </>
  )
}

function educationHighschool(text) {
  const [school, place] = text.split('\n')
  return (
    <div className="tout-card">
      <b>{school.replace(/, Class of \d{4}$/, '')}</b>
      <div className="tout-card__sub">
        <span>{place}</span>
        <span className="tout-year">{school.match(/Class of \d{4}$/)?.[0]}</span>
      </div>
    </div>
  )
}

function projects(text) {
  const host = 'devops.junhanshin.com'
  const [before, after] = text.split(host)
  return (
    <div className="tout-link-line">
      {before}
      <a href={`https://${host}`} target="_blank" rel="noopener noreferrer">
        {host}
      </a>
      {after}
    </div>
  )
}

function skillsSummary(text) {
  const blocks = text.split('\n--\n')
  const hint = blocks.pop()
  return (
    <>
      <div className="tout-summary">
        {blocks.map((block, i) => {
          const m = block.match(/^(\w+): (.*?)(, and more\.)$/)
          if (!m) return <div key={block}>{block}</div>
          return (
            <div key={block} className={`tout-tone-${SERIES[i % SERIES.length]}`}>
              <b>{m[1]}</b>
              <span>
                {m[2]}
                <i>{m[3]}</i>
              </span>
            </div>
          )
        })}
      </div>
      <Hint text={joinLines(hint)} />
    </>
  )
}

function skillsTechnical(text) {
  return text.split('\n\n').map((block, i) => {
    const line = joinLines(block)
    const at = line.indexOf(': ')
    const tone = SERIES[i % SERIES.length]
    return (
      <div key={line} className="tout-cat">
        <h4 className={`tout-tone-${tone}`}>{line.slice(0, at)}</h4>
        <Chips items={splitItems(line.slice(at + 2))} tone={tone} />
      </div>
    )
  })
}

const chipsOnly = (tone) => (text) => <Chips items={splitItems(joinLines(text))} tone={tone} />

function languages(text) {
  return (
    <div className="tout-stack">
      {text.split('\n').map((line) => {
        const [name, level] = line.split(': ')
        return (
          <div key={line} className="tout-pillrow">
            <b>{name}</b>
            <span className={`tout-pill tout-tone-${LEVEL_TONE[level] ?? 'sky'}`}>{level}</span>
          </div>
        )
      })}
    </div>
  )
}

function certs(text) {
  return (
    <div className="tout-card tout-cert">
      <img src="/icons/aws/aws.svg" alt="" />
      <b>{text}</b>
      <span className="tout-pill tout-tone-mint">held</span>
    </div>
  )
}

function contact(text) {
  return (
    <div className="tout-stack">
      {text.split('\n').map((line) => {
        const [label, value] = line.split(': ')
        const placeholder = value.includes('[placeholder]')
        return (
          <div key={line} className="tout-contact">
            <em>{label}</em>
            <span className={placeholder ? 'is-empty' : undefined}>{value}</span>
            {!placeholder && <CopyButton value={value} />}
          </div>
        )
      })}
    </div>
  )
}

function help(text) {
  return (
    <dl className="tout-help">
      {text.split('\n').map((row) => {
        const [name, ...rest] = row.split(' : ')
        const desc = rest.join(' : ')
        const m = desc.match(/^(.*?) \((--.*)\)$/)
        return (
          <div key={row}>
            <dt>{name.trim()}</dt>
            <dd>
              {m ? m[1] : desc}
              {/* Each flag is held whole, so a wrap can't land between its
                  hyphens and leave "--" at the end of a line. */}
              {m && (
                <code>
                  {`(${m[2]})`.split(' ').map((flag, i) => [
                    i > 0 && ' ',
                    <span key={flag} className="tout-nowrap">
                      {flag}
                    </span>,
                  ])}
                </code>
              )}
            </dd>
          </div>
        )
      })}
    </dl>
  )
}

const FORMATTERS = {
  whoami: { '': whoami },
  experience: { '': experience },
  education: {
    '': education,
    '--college': educationCollege,
    '--latest': educationLatest,
    '--highschool': educationHighschool,
  },
  projects: { '': projects },
  skills: {
    '': skillsSummary,
    '--technical': skillsTechnical,
    '--soft': chipsOnly('mint'),
    '--office': chipsOnly('sky'),
    '--design': chipsOnly('lilac'),
    '--management': chipsOnly('amber'),
  },
  languages: { '': languages },
  certs: { '': certs },
  contact: { '': contact },
  help: { '': help },
}

// The visitors answer: the count picked out when it arrived, the failure
// lines in the warning colour.
function visitors(text) {
  const m = text.match(/^([\d,]+) (.*)$/)
  if (!m) return <div className={text.startsWith('Let me check') ? 'tout-dim' : 'tout-warn'}>{text}</div>
  return (
    <div className="tout-count">
      <span className="tout-num">{m[1]}</span> {m[2]}
    </div>
  )
}

export default function TerminalOutput({ entry }) {
  if (entry.tone === 'error') return <div className="tout-error">{entry.text}</div>
  if (entry.tone === 'hint') return <Hint text={entry.text} />
  if (entry.command === 'visitors') return visitors(entry.text)
  const format = FORMATTERS[entry.command]?.[entry.flag ?? '']
  if (!format) return <div className="tout-plain">{entry.text}</div>
  try {
    return format(entry.text)
  } catch {
    return <div className="tout-plain">{entry.text}</div>
  }
}
