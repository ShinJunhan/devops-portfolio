import { useRef } from 'react'
import ProjectsNetwork from './ProjectsNetwork.jsx'
import useRevealOnce from './useRevealOnce.js'

// Projects. The eight case studies sit inside one region frame named for the
// site they open on, split into a team subnet and a solo subnet. Each card is
// an isometric platform carrying six of the project's tools, its role, and a
// Highlights drawer that opens from its own bar, so the card's link never
// moves under the pointer. The side columns carry the Cisco network down from
// About: on-prem to AWS over a site-to-site tunnel on both sides.

const LINK = (slug) => `https://devops.junhanshin.com/#/projects/${slug}`

const PROJECTS = [
  {
    slug: 'kt-fellowship-project', title: 'Midam', full: 'Secure Cloud Infrastructure and GitOps Delivery for an E‑Commerce Platform',
    kind: 'Fellowship', status: 'Delivered', accent: '#4FA88F', role: ['Deputy Squad Lead', 'Network & Security Owner'],
    stack: [['EKS', 'tools/eks'], ['Terraform', 'tools/terraform'], ['VPC', 'aws/vpc'], ['WAF', 'aws/waf'], ['GuardDuty', 'aws/guardduty'], ['Argo CD', 'tools/argocd']],
    did: ['Built **EKS** with six node groups', 'Triaged 184 **Trivy** findings'], result: ['0', 'data lost after a shutdown'],
  },
  {
    slug: 'hailcast', title: 'ThisPod-ThatPod', full: 'Autoscaling and FinOps Cloud Infrastructure Driven by AI Demand Forecasting',
    kind: 'Team build', status: 'Delivered', accent: '#E08A3C', role: ['Team Lead', 'Operations Track Owner'],
    stack: [['EKS', 'tools/eks'], ['Karpenter', 'tools/karpenter'], ['KEDA', 'tools/keda'], ['OpenCost', 'tools/opencost'], ['Terraform', 'tools/terraform'], ['Argo CD', 'tools/argocd']],
    did: ['Built the **teardown orchestrator**', 'Added a teardown **account guard**'], result: ['−26.5%', 'worker pods in simulation'],
  },
  {
    slug: 'lock-n-lock', title: 'Lock-N-Lock', full: 'Real-Time Security Detection and Self-Healing Infrastructure for a Financial Service Platform',
    kind: 'Team build', status: 'Delivered', accent: '#D9645A', role: ['Team Lead', 'Infra Track Owner'],
    stack: [['Terraform', 'tools/terraform'], ['Ansible', 'tools/ansible'], ['GitHub Actions', 'tools/github-actions'], ['Docker', 'tools/docker'], ['Trivy', 'tools/trivy'], ['OWASP ZAP', 'tools/owasp-zap']],
    did: ['Gave five people their own **state**', 'Built the **Tailscale** hybrid link'], result: ['4', 'independent security layers'],
  },
  {
    slug: 'echochallengers', title: 'EchoChallengers', full: 'Self-Healing AWS Infrastructure',
    kind: 'Team build', status: 'Delivered', accent: '#2C7A88', role: ['Infrastructure Build Lead', 'PR Owner'],
    stack: [['Terraform', 'tools/terraform'], ['Ansible', 'tools/ansible'], ['VMware', 'tools/vmware'], ['Prometheus', 'tools/prometheus'], ['Alertmanager', 'tools/alertmanager'], ['Grafana', 'tools/grafana']],
    did: ['Built the **Terraform** foundation', 'Merged **24 pull requests**'], result: ['30–60s', 'recovery from failure'],
  },
  {
    slug: 'individual-project-two', title: 'ShimonVault', full: 'Self‑Directed Practice in Cloud Security on Hybrid Infrastructure',
    kind: 'Solo build', status: 'Delivered', accent: '#A04C5E', role: ['Solo Engineer', 'Infra and Security'],
    stack: [['Lambda', 'aws/lambda'], ['DynamoDB', 'aws/dynamodb'], ['EventBridge', 'aws/eventbridge'], ['Terraform', 'tools/terraform'], ['FastAPI', 'tools/fastapi'], ['GitHub Actions', 'tools/github-actions']],
    did: ['Set up **RDS** replication on‑prem', 'Built a **blue/green** release'], result: ['8', 'failed logins open an incident'],
  },
  {
    slug: 'individual-project-one', title: 'Project1-Self-Build', full: 'Self-Directed Study in Hybrid Cloud Infrastructure',
    kind: 'Solo build', status: 'Delivered', accent: '#3D6B52', role: ['Solo Engineer', 'Infra and CI/CD'],
    stack: [['Terraform', 'tools/terraform'], ['Ansible', 'tools/ansible'], ['GitHub Actions', 'tools/github-actions'], ['Docker', 'tools/docker'], ['HAProxy', 'tools/haproxy'], ['Prometheus', 'tools/prometheus']],
    did: ['Wrote all 15 **Ansible** roles', 'Built a **FastAPI** recovery webhook'], result: ['1 push', 'deploys both environments'],
  },
  {
    slug: 'cloud-resume-challenge', title: 'Cloud Resume Challenge', full: 'Cost-Safe Serverless Résumé on Cloudflare and AWS',
    kind: 'Challenge', status: 'Ongoing', accent: '#A3438A', role: ['Solo Engineer', ''],
    stack: [['Cloudflare Pages', 'tools/cloudflare-pages'], ['Lambda', 'aws/lambda'], ['DynamoDB', 'aws/dynamodb'], ['Terraform', 'tools/terraform'], ['GitHub Actions', 'tools/github-actions'], ['GitHub OIDC', 'tools/github-oidc']],
    did: ['Built a **Lambda** visitor counter', 'Deployed through GitHub **OIDC**'], result: ['3', 'providers in one pipeline'],
  },
  {
    slug: 'kubernetes-challenge', title: 'Kubernetes Challenge', full: 'Self-Hosted GitOps Résumé on a Local Kubernetes Cluster',
    kind: 'Challenge', status: 'Planned', accent: '#7A5BA6', role: ['Solo Engineer', ''],
    stack: [['Kubernetes', 'tools/kubernetes'], ['Docker', 'tools/docker'], ['Helm', 'tools/helm'], ['Argo CD', 'tools/argocd'], ['Terraform', 'tools/terraform'], ['GitHub Actions', 'tools/github-actions']],
    did: ['Starts after the résumé challenge'], result: null,
  },
]

const GROUPS = [
  {
    id: 'team', label: 'Team projects', icon: 'cloud',
    caption: 'I use team builds to learn how my infrastructure decisions affect the people who build on them.',
    slugs: ['kt-fellowship-project', 'hailcast', 'lock-n-lock', 'echochallengers'],
  },
  {
    id: 'solo', label: 'Solo projects', icon: 'user',
    caption: 'I use solo builds to find my own blind spots before they reach a production system.',
    slugs: ['individual-project-two', 'individual-project-one', 'cloud-resume-challenge', 'kubernetes-challenge'],
  },
]

const bySlug = Object.fromEntries(PROJECTS.map((p) => [p.slug, p]))

// Keeps a hyphenated name on one line: "Self-Directed" never breaks at its hyphen.
const glue = (t) => t.replace(/(\w)-(\w)/g, '$1‑$2')

// "**word**" marks the keyword in a highlight line.
function Marked({ text }) {
  return glue(text).split(/(\*\*.+?\*\*)/).map((part, i) => (part.startsWith('**') ? <b key={i}>{part.slice(2, -2)}</b> : part))
}

const CloudIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M7 18h10a4 4 0 0 0 .5-8 6 6 0 0 0-11.4 1.5A3.3 3.3 0 0 0 7 18z" /></svg>
)
const UserIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></svg>
)
const ArrowRight = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
)

// The heading set on an isometric slab, the same form as each project's platform.
function HeadingSlab() {
  return (
    <svg className="pj-head__slab" viewBox="0 0 240 172" role="img" aria-labelledby="projects-heading">
      <polygon points="20,78 120,136 120,158 20,100" fill="#2F4A5B" />
      <polygon points="120,136 220,78 220,100 120,158" fill="#243A48" />
      <polygon points="120,20 220,78 120,136 20,78" fill="#3B5A6E" />
      <g transform="matrix(0.866 -0.5 0.866 0.5 120 78)">
        <text id="projects-heading" x="0" y="9" textAnchor="middle" className="pj-head__word">
          Projects<tspan fill="#A5C2CF">.</tspan>
        </text>
      </g>
    </svg>
  )
}

// One project's platform: six upright tool tiles on an isometric slab in its color.
// A planned project is drawn as a dashed outline.
function Platform({ p }) {
  const a = p.accent
  const ghost = p.status === 'Planned'
  const dash = ghost ? '5 4' : undefined
  const spots = [[84, 56], [120, 56], [156, 56], [84, 92], [120, 92], [156, 92]]
  const s = 28
  const ic = 19
  return (
    <svg className="pj-card__slab" viewBox="0 0 240 160" aria-hidden="true">
      <ellipse cx="120" cy="146" rx="100" ry="13" fill="rgba(31,46,68,.08)" />
      <g className="pj-card__lift">
        <polygon points="20,78 120,136 120,152 20,94" fill={ghost ? 'transparent' : a} stroke={a} strokeWidth="1.2" strokeDasharray={dash} />
        <polygon points="120,136 220,78 220,94 120,152" fill={ghost ? 'transparent' : `color-mix(in srgb, ${a} 70%, #000)`} stroke={a} strokeWidth="1.2" strokeDasharray={dash} />
        <polygon points="120,20 220,78 120,136 20,78" fill={ghost ? 'transparent' : `color-mix(in srgb, ${a} 14%, var(--card-bg))`} stroke={a} strokeWidth="1.4" strokeDasharray={dash} />
        {p.stack.map(([name, icon], k) => {
          const [x, y] = spots[k]
          return (
            <g key={name}>
              <ellipse cx={x} cy={y + s / 2 + 3} rx={s / 2 - 1} ry="4" fill="rgba(31,46,68,.13)" />
              <rect x={x - s / 2} y={y - s / 2} width={s} height={s} fill="var(--card-bg)" stroke={`color-mix(in srgb, ${a} 45%, var(--border))`} strokeDasharray={ghost ? '3 3' : undefined} />
              <image href={`/icons/${icon}.svg`} x={x - ic / 2} y={y - ic / 2} width={ic} height={ic} opacity={ghost ? 0.5 : undefined}>
                <title>{name}</title>
              </image>
            </g>
          )
        })}
      </g>
    </svg>
  )
}

const STATUS_DOT = { Delivered: '', Ongoing: 'is-ongoing', Planned: 'is-planned' }

function ProjectCard({ p, i = 0 }) {
  const [role, sub] = p.role
  const planned = p.status === 'Planned'

  return (
    <a
      className="pj-card"
      href={LINK(p.slug)}
      target="_blank"
      rel="noopener noreferrer"
      style={{ '--a': p.accent, '--i': i }}
    >
      <span className="pj-card__kind">{p.kind.toUpperCase()}</span>
      <Platform p={p} />
      <div className="pj-card__meta">
        <span className="pj-card__status"><i className={STATUS_DOT[p.status]} />{p.status}</span>
        <h3 className="pj-card__name">{p.title}</h3>
      </div>
      <p className="pj-card__full">{glue(p.full)}</p>
      <div className="pj-card__role-row">
        <span className="pj-card__role">
          <span className="pj-card__role-k">MY ROLE</span>
          <span className="pj-card__role-v"><b>{role}</b>{sub && <span>{glue(sub)}</span>}</span>
        </span>
      </div>
      {/* Always shown: the highlights read at a glance, with nothing to open. */}
      <div className="pj-card__highlights">
        <span className="pj-card__label">{planned ? 'Up next' : 'Highlights'}</span>
        <ul>{p.did.map((d) => <li key={d}><Marked text={d} /></li>)}</ul>
        {p.result && (
          <>
            <span className="pj-card__label">Result</span>
            <div className="pj-card__result"><b>{p.result[0]}</b>{p.result[1]}</div>
          </>
        )}
      </div>
      <span className="pj-card__btn">View case study <ArrowRight /></span>
    </a>
  )
}

// One row of projects (team or solo). Each row plays its own entrance when
// it scrolls into view, so the second row is still to come when the reader
// reaches it.
function ProjectsSubnet({ g }) {
  const ref = useRef(null)
  const reveal = useRevealOnce(ref)
  return (
    <div ref={ref} className={`pj-subnet pj-subnet--${g.id}`} data-reveal={reveal}>
      <span className="pj-subnet__label">{g.icon === 'cloud' ? <CloudIcon /> : <UserIcon />}{g.label}</span>
      <p className="pj-subnet__caption">{g.caption}</p>
      <div className="pj-grid">
        {g.slugs.map((s, i) => <ProjectCard key={s} p={bySlug[s]} i={i} />)}
      </div>
    </div>
  )
}

export default function ProjectsSection() {
  const sectionRef = useRef(null)
  const headRef = useRef(null)
  const reveal = useRevealOnce(headRef)
  return (
    <section ref={sectionRef} id="projects" className="projects" aria-labelledby="projects-heading">
      <ProjectsNetwork hostRef={sectionRef} />
      {/* The graph paper dissolves into Skills' cream ground over the last
          stretch of the section, so the two meet without a seam. */}
      <div className="projects__mist" aria-hidden="true" />
      <div className="pj-wrap">
        <div ref={headRef} className="pj-intro" data-reveal={reveal}>
          <div className="pj-mark"><span className="pj-mark__n">02</span><span className="pj-mark__t">Projects</span></div>
          <div className="pj-head">
            <HeadingSlab />
            <p className="pj-head__lede">
              <span>Building these projects trained me to design every system for failure and to account for its cost from the start.</span>
              <span>Each case study below shows a decision where planning for failure and cost changed the design.</span>
            </p>
          </div>
        </div>
        <div className="pj-region" data-reveal={reveal}>
          <span className="pj-region__tag"><CloudIcon />devops.junhanshin.com</span>
          {GROUPS.map((g) => <ProjectsSubnet key={g.id} g={g} />)}
        </div>
      </div>
    </section>
  )
}
