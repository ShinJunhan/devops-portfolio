const ICON = {
  width: 18,
  height: 18,
  viewBox: '0 0 24 24',
  'aria-hidden': true,
}
const LINE = {
  ...ICON,
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
}

const MailIcon = () => (
  <svg {...LINE}>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="M4 6.5l8 6.5 8-6.5" />
  </svg>
)

// Notion and the resume are left out on purpose: a public resume would
// expose a phone number.
const LINKS = [
  {
    label: 'LinkedIn',
    sub: 'Connect',
    href: 'https://www.linkedin.com/in/junhan-shin/',
    color: '#0A66C2',
    icon: (
      <svg {...ICON} fill="currentColor">
        <path d="M5.3 9.4h2.9V19H5.3zM6.75 5a1.7 1.7 0 1 1 0 3.4 1.7 1.7 0 0 1 0-3.4zM10.1 9.4h2.8v1.3c.4-.75 1.35-1.55 2.8-1.55 3 0 3.55 1.95 3.55 4.5V19h-2.9v-4.75c0-1.15 0-2.6-1.6-2.6s-1.85 1.25-1.85 2.5V19h-2.8z" />
      </svg>
    ),
  },
  {
    label: 'GitHub',
    sub: 'Code and IaC',
    href: 'https://github.com/ShinJunhan',
    color: '#1F2E44',
    icon: (
      <svg {...ICON} fill="currentColor">
        <path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.6 2.4 1.1 3 .9.1-.7.4-1.1.6-1.4-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.8 1a9.6 9.6 0 0 1 5 0c1.9-1.3 2.8-1 2.8-1 .5 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.9-2.4 4.7-4.6 5 .4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2z" />
      </svg>
    ),
  },
]

// A contact card: an invitation with the email as its one clear action on
// the left, and the other places to find me as tiles on the right, each in
// its brand color with its logo large and faint in the corner.
export default function Footer() {
  return (
    <footer className="site-foot">
      <div className="site-foot__card">
        <div className="site-foot__lead">
          <h2 className="site-foot__title">Let's build something reliable.</h2>
          <p className="site-foot__text">
            I am open to Cloud, DevOps, and Cloud Operations roles in the Boston area or remote.
          </p>
          <a className="site-foot__mail" href="mailto:junhanshin.dev@gmail.com">
            <MailIcon />
            junhanshin.dev@gmail.com
          </a>
        </div>
        <div className="site-foot__find">
          <span className="site-foot__k">Find me on</span>
          <div className="site-foot__tiles">
            {LINKS.map((l) => (
              <a
                key={l.label}
                className="site-foot__tile"
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                style={{ '--c': l.color }}
              >
                <span className="site-foot__ic" aria-hidden="true">{l.icon}</span>
                <span>
                  <b>{l.label}</b>
                  <small>{l.sub}</small>
                </span>
              </a>
            ))}
          </div>
        </div>
      </div>
      <p className="site-foot__copy">© {new Date().getFullYear()} Junhan Shin</p>
    </footer>
  )
}
