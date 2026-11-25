// Shared pieces for the Cloud Resume Challenge sections: the two ways their
// text turns into code spans, and the small glyphs they all draw.

// `backticks` become code. Used for task titles and their checks, which name
// the one file or action they are about.
export function Inline({ text }) {
  return String(text)
    .split(/(`[^`]+`)/)
    .map((part, i) =>
      part.startsWith('`') && part.endsWith('`') ? <code key={i}>{part.slice(1, -1)}</code> : part
    )
}

// A word shaped like a path, a file or a key=value becomes code on its own,
// so the step text can say `infra/lambda.tf` without marking it up. Plain
// numbers and prices stay text.
const PATHLIKE = /^[A-Za-z0-9$-]*[/_.:=][A-Za-z0-9/._:=$*-]*[A-Za-z0-9*]$/
const NUMERIC = /^[0-9.$%]+$/

export function Auto({ text }) {
  const words = String(text).split(' ')
  return words.map((word, i) => {
    const sep = i < words.length - 1 ? ' ' : ''
    if (PATHLIKE.test(word) && !NUMERIC.test(word)) {
      return (
        <span key={i}>
          <code className="hb-ic">{word}</code>
          {sep}
        </span>
      )
    }
    return word + sep
  })
}

export function Chevron({ className }) {
  return (
    <svg className={className} viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M4.5 2.5L8 6l-3.5 3.5" />
    </svg>
  )
}

export function Check({ width = 1.8 }) {
  return (
    <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth={width} aria-hidden="true">
      <path d="M2.5 6.2l2.3 2.3 4.7-5" />
    </svg>
  )
}

export function FileGlyph() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
      <path d="M4 1.5h5l3 3v10H4z" />
      <path d="M9 1.5v3h3" />
    </svg>
  )
}

export function FolderGlyph() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
      <path d="M1.5 4h5l1.5 1.5h6.5v8h-13z" />
    </svg>
  )
}

// Shell commands get a `$ ` prompt, code is shown as written.
export function CommandBlock({ lines, code = false }) {
  if (!lines?.length) return null
  return (
    <div className={`hb-cmd${code ? ' hb-code' : ''}`}>
      <code>{code ? lines.join('\n') : lines.map((line) => `$ ${line}`).join('\n')}</code>
    </div>
  )
}
