const ArrowIcon = () => (
  <svg className="cta-button__arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
)

export default function CTAButtons() {
  const buttonStyle = {
    textAlign: 'center',
    padding: '1.1rem 1.5rem',
    borderRadius: 'var(--radius-sm)',
    background: 'var(--accent-base)',
    color: 'white',
    fontWeight: 700,
    fontFamily: 'var(--font-label)',
    fontSize: 'clamp(1rem, 0.9rem + 0.3vw, 1.15rem)',
    textDecoration: 'none',
    marginBottom: '14px',
  }

  return (
    <div style={{ marginBottom: '2rem' }}>
      {/* TODO: replace with real devops.junhanshin.com link once live */}
      {/* Extra room below: the glow this button gives off when an envelope
          arrives reaches about 42px, and it should not wash over the next
          button. */}
      <a href="https://devops.junhanshin.com" className="cta-button" style={{ ...buttonStyle, marginBottom: '48px' }}>
        View Cloud/DevOps Portfolio <ArrowIcon />
      </a>
      {/* TODO: link the 2nd subdomain once it is built. Until then the
          button is shown as coming soon and does not navigate. */}
      <a
        href="#"
        className="cta-button cta-button--soon"
        aria-disabled="true"
        onClick={(e) => e.preventDefault()}
        style={{ ...buttonStyle, background: 'transparent', color: 'var(--accent-base)', border: '1px dashed var(--accent-base)', opacity: 0.72, cursor: 'default' }}
      >
        Program Leadership Portfolio <span style={{ fontWeight: 500 }}>(coming soon)</span> <ArrowIcon />
      </a>
    </div>
  )
}
