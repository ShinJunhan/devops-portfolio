import { GROUPS, accentFor, projectsInGroup } from '../data/projects.js'
import { projectHref } from '../lib/useHashRoute.js'
import { CloseIcon } from './icons.jsx'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

// '2026-10' -> 'Oct 2026'. Spelled out by hand rather than through
// toLocaleDateString, so the label never changes with the visitor's locale.
function formatMonth(yearMonth) {
  const [year, month] = yearMonth.split('-')
  return `${MONTHS[Number(month) - 1]} ${year}`
}

// A delivered project shows the month it ended; one without `delivered` is
// still in progress.
function ProjectStatus({ delivered }) {
  if (!delivered) {
    return <span className="sidebar__status sidebar__status--ongoing">Ongoing</span>
  }
  return (
    <span className="sidebar__status">
      <span className="sidebar__status-label">Delivered</span>
      <span className="sidebar__status-date">{formatMonth(delivered)}</span>
    </span>
  )
}

// Every list is an <ol>, and the count runs on from one section to the next
// (the counter lives on the nav), so adding a project is a data edit with no
// numbers to renumber by hand.
function ProjectList({ group, activeSlug, onNavigate }) {
  const projects = projectsInGroup(group.id)
  if (projects.length === 0) return null

  return (
    <section className="sidebar__group">
      <h2 className="sidebar__group-title">{group.label}</h2>
      <ol className="sidebar__list">
        {projects.map((project) => {
          const active = project.slug === activeSlug
          return (
            <li key={project.slug}>
              <a
                className={`sidebar__link${active ? ' sidebar__link--active' : ''}`}
                href={projectHref(project.slug)}
                aria-current={active ? 'page' : undefined}
                onClick={onNavigate}
                // Hover tints the title and its number in the project's own
                // page colour.
                style={{ '--project-accent': accentFor(project) }}
              >
                <span className="sidebar__title">{project.title}</span>
                <ProjectStatus delivered={project.delivered} />
              </a>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

export default function Sidebar({ activeSlug, open, onClose }) {
  return (
    <nav
      id="workspace-sidebar"
      className={`sidebar${open ? ' sidebar--open' : ''}`}
      aria-label="Projects"
    >
      <div className="sidebar__head">
        {/* The name is the way back to the welcome state. */}
        <a className="sidebar__brand" href="#/" onClick={onClose}>
          Junhan Shin
        </a>
        {/* Only reachable at the width where the sidebar is a drawer. */}
        <button type="button" className="sidebar__close" onClick={onClose}>
          <CloseIcon />
          <span className="sr-only">Close navigation</span>
        </button>
      </div>

      {GROUPS.map((group) => (
        <ProjectList key={group.id} group={group} activeSlug={activeSlug} onNavigate={onClose} />
      ))}
    </nav>
  )
}
