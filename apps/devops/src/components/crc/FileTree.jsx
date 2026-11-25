// The project's folders as `tree --dirsfirst` prints them, for the File tree
// tab in Resources. Nodes are [name, children] for a folder and
// [name, null, flag] for a file, where flag 'p' is not written yet and 'l'
// is ignored by Git.
export function countFiles(node) {
  return (node[1] ?? []).reduce((sum, child) => sum + (child[1] ? countFiles(child) : 1), 0)
}

function lines(node, prefix, last, root, out) {
  const [name, children, flag] = node
  if (root) {
    out.push(<b key={out.length}>{name}</b>, '\n')
  } else {
    out.push(prefix + (last ? '└── ' : '├── '))
    if (children) out.push(<b key={out.length}>{name}</b>)
    else {
      out.push(
        <span key={out.length} className={flag ? `f-${flag}` : undefined}>
          {name}
        </span>
      )
      if (flag === 'l') out.push('  ', <i key={out.length}># local only</i>)
    }
    out.push('\n')
  }
  const kids = children ?? []
  kids.forEach((child, i) => lines(child, root ? '' : prefix + (last ? '    ' : '│   '), i === kids.length - 1, false, out))
  return out
}

export default function FileTree({ tree }) {
  return (
    <div className="ftpane2">
      <div className="readme__frame">
        <div className="readme__viewport ft-vp">
          <div className="ft ft-term">
            <code>
              {'$ tree --dirsfirst\n'}
              {lines(tree, '', true, true, [])}
            </code>
          </div>
        </div>
      </div>
    </div>
  )
}
