import { useContext, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import SkillField from './SkillField.jsx'
import { BandReveal } from './bandReveal.js'

// Every category's skills, drawn as one ambient field until a tab is
// picked — at which point that category's icons converge into a honeycomb
// that owns the whole section.
//
// `basePath` points at a real vendor-logo set; categories without one omit
// it and fall back to the inline glyph named by `glyph`. A service whose logo
// sits somewhere its slug doesn't imply names the file with `icon` instead.
const GROUPS = [
  {
    id: 'cloud',
    label: 'Cloud (AWS)',
    accent: 'var(--cat-cloud)',
    basePath: '/icons/aws',
    services: [
      { slug: 'ec2', label: 'EC2', glyph: 'server' },
      { slug: 's3', label: 'S3', glyph: 'archive' },
      { slug: 'vpc', label: 'VPC', glyph: 'network' },
      { slug: 'route53', label: 'Route 53', glyph: 'globe' },
      { slug: 'alb', label: 'ALB', glyph: 'shuffle' },
      { slug: 'rds', label: 'RDS', glyph: 'database' },
      { slug: 'iam', label: 'IAM', glyph: 'key' },
      { slug: 'cloudwatch', label: 'CloudWatch', glyph: 'pulse' },
      { slug: 'dynamodb', label: 'DynamoDB', glyph: 'layers' },
      { slug: 'lambda', label: 'Lambda', glyph: 'bolt' },
      { slug: 'cloudfront', label: 'CloudFront', glyph: 'broadcast' },
      { slug: 'session-manager', label: 'Session Manager', glyph: 'console', icon: '/icons/aws/ssm.svg' },
      { slug: 'secrets-manager', label: 'Secret Manager', glyph: 'lock' },
      { slug: 'ecr', label: 'ECR', glyph: 'box' },
      { slug: 'sns', label: 'SNS', glyph: 'bell' },
      { slug: 'sqs', label: 'SQS', glyph: 'layers' },
      { slug: 'eventbridge', label: 'EventBridge', glyph: 'route' },
      { slug: 'acm', label: 'ACM', glyph: 'lock' },
      { slug: 'kms', label: 'KMS', glyph: 'key' },
      { slug: 'waf', label: 'WAF', glyph: 'shield' },
      { slug: 'guardduty', label: 'GuardDuty', glyph: 'search' },
      { slug: 'codebuild', label: 'CodeBuild', glyph: 'wrench' },
      { slug: 'parameter-store', label: 'Parameter Store', glyph: 'gear' },
    ],
  },
  {
    id: 'iac',
    label: 'IaC',
    accent: 'var(--cat-iac)',
    basePath: '/icons/tools',
    services: [
      { slug: 'terraform', label: 'Terraform', glyph: 'layers' },
      { slug: 'ansible', label: 'Ansible', glyph: 'gear' },
    ],
  },
  {
    id: 'containers',
    label: 'Containers / Orchestration',
    accent: 'var(--cat-containers)',
    basePath: '/icons/tools',
    services: [
      { slug: 'docker', label: 'Docker', glyph: 'box' },
      { slug: 'kubernetes', label: 'Kubernetes', glyph: 'hexagon' },
      { slug: 'helm', label: 'Helm', glyph: 'wheel' },
      { slug: 'keda', label: 'KEDA', glyph: 'arrows-updown' },
      { slug: 'karpenter', label: 'Karpenter', glyph: 'network' },
      { slug: 'eks', label: 'EKS', glyph: 'cloud' },
      { slug: 'harbor', label: 'Harbor', glyph: 'anchor' },
      { slug: 'docker-hub', label: 'Docker Hub', glyph: 'box' },
      { slug: 'portainer', label: 'Portainer', glyph: 'console' },
    ],
  },
  {
    id: 'cicd',
    label: 'CI/CD & GitOps',
    accent: 'var(--cat-cicd)',
    basePath: '/icons/tools',
    services: [
      { slug: 'github-actions', label: 'GitHub Actions', glyph: 'play' },
      { slug: 'jenkins', label: 'Jenkins', glyph: 'wrench' },
      { slug: 'argocd', label: 'ArgoCD', glyph: 'sync' },
      { slug: 'gitea', label: 'Gitea', glyph: 'git-branch' },
      { slug: 'blue-green', label: 'Blue/Green', glyph: 'swap' },
      { slug: 'argo-rollouts', label: 'Argo Rollouts', glyph: 'sync' },
      { slug: 'github-oidc', label: 'GitHub OIDC', glyph: 'key' },
    ],
  },
  {
    id: 'monitoring',
    label: 'Monitoring / Testing',
    accent: 'var(--cat-monitoring)',
    basePath: '/icons/tools',
    services: [
      { slug: 'prometheus', label: 'Prometheus', glyph: 'flame' },
      { slug: 'grafana', label: 'Grafana', glyph: 'chart-bar' },
      { slug: 'alertmanager', label: 'AlertManager', glyph: 'bell' },
      { slug: 'opencost', label: 'OpenCost', glyph: 'coin' },
      { slug: 'loki', label: 'Loki', glyph: 'file-code' },
      { slug: 'promtail', label: 'Promtail', glyph: 'route' },
      { slug: 'tempo', label: 'Tempo', glyph: 'pulse' },
      { slug: 'node-exporter', label: 'Node Exporter', glyph: 'server' },
      { slug: 'cadvisor', label: 'cAdvisor', glyph: 'box' },
      { slug: 'k6', label: 'k6', glyph: 'pulse', icon: '/icons/tools/k6.svg' },
      { slug: 'locust', label: 'Locust', glyph: 'pulse', icon: '/icons/tools/locust.svg' },
    ],
  },
  {
    id: 'networking',
    label: 'Networking',
    accent: 'var(--cat-networking)',
    services: [
      { slug: 'nginx', label: 'Nginx', glyph: 'route', icon: '/icons/tools/nginx.svg' },
      { slug: 'dns', label: 'DNS', glyph: 'globe' },
      { slug: 'tls', label: 'TLS / SSL', glyph: 'lock' },
      { slug: 'subnetting', label: 'Subnetting / CIDR', glyph: 'network' },
      { slug: 'load-balancing', label: 'Load Balancing', glyph: 'shuffle' },
      { slug: 'iptables', label: 'iptables', glyph: 'shield' },
      { slug: 'vpn', label: 'VPN', glyph: 'key' },
      { slug: 'haproxy', label: 'HAProxy', glyph: 'shuffle', icon: '/icons/tools/haproxy.svg' },
      { slug: 'cloudflare', label: 'Cloudflare', glyph: 'cloud', icon: '/icons/tools/cloudflare.svg' },
      { slug: 'cloudflare-pages', label: 'Cloudflare Pages', glyph: 'cloud', icon: '/icons/tools/cloudflare-pages.svg' },
      { slug: 'tailscale', label: 'Tailscale', glyph: 'network', icon: '/icons/tools/tailscale.svg' },
    ],
  },
  {
    id: 'databases',
    label: 'Databases',
    accent: 'var(--cat-databases)',
    services: [
      { slug: 'mysql', label: 'MySQL', glyph: 'database', icon: '/icons/tools/mysql.svg' },
      { slug: 'postgresql', label: 'PostgreSQL', glyph: 'database', icon: '/icons/tools/postgresql.svg' },
      { slug: 'db-dynamodb', label: 'DynamoDB', glyph: 'layers', icon: '/icons/aws/dynamodb.svg' },
      { slug: 'redis', label: 'Redis', glyph: 'bolt', icon: '/icons/tools/redis.svg' },
      { slug: 'cloudnativepg', label: 'CloudNativePG', glyph: 'database', icon: '/icons/tools/cloudnativepg.svg' },
      { slug: 'sqlalchemy', label: 'SQLAlchemy', glyph: 'database', icon: '/icons/tools/sqlalchemy.svg' },
    ],
  },
  {
    id: 'scripting',
    label: 'Scripting / Languages',
    accent: 'var(--cat-scripting)',
    services: [
      { slug: 'bash', label: 'Bash', glyph: 'console', icon: '/icons/tools/bash.svg' },
      { slug: 'python', label: 'Python', glyph: 'code', icon: '/icons/tools/python.svg' },
      { slug: 'yaml', label: 'YAML', glyph: 'file-code' },
      { slug: 'hcl', label: 'HCL', glyph: 'braces' },
      { slug: 'sql', label: 'SQL', glyph: 'database' },
      { slug: 'makefile', label: 'Makefile', glyph: 'file-code', icon: '/icons/tools/makefile.svg' },
      { slug: 'fastapi', label: 'FastAPI', glyph: 'bolt', icon: '/icons/tools/fastapi.svg' },
      { slug: 'flask', label: 'Flask', glyph: 'code', icon: '/icons/tools/flask.svg' },
      { slug: 'react', label: 'React', glyph: 'code', icon: '/icons/tools/react.svg' },
      { slug: 'vite', label: 'Vite', glyph: 'bolt', icon: '/icons/tools/vite.svg' },
      { slug: 'lightgbm', label: 'LightGBM', glyph: 'chart-bar', icon: '/icons/tools/lightgbm.svg' },
    ],
  },
  {
    id: 'security',
    label: 'Security tooling',
    accent: 'var(--cat-security)',
    services: [
      { slug: 'trivy', label: 'Trivy', glyph: 'search', icon: '/icons/tools/trivy.svg' },
      { slug: 'sonarqube', label: 'SonarQube', glyph: 'chart-bar', icon: '/icons/tools/sonarqube.svg' },
      { slug: 'owasp-zap', label: 'OWASP ZAP', glyph: 'shield', icon: '/icons/tools/owasp-zap.svg' },
      { slug: 'vault', label: 'Vault', glyph: 'lock', icon: '/icons/tools/vault.svg' },
      { slug: 'fail2ban', label: 'fail2ban', glyph: 'shield', icon: '/icons/tools/fail2ban.svg' },
      { slug: 'bandit', label: 'Bandit', glyph: 'search', icon: '/icons/tools/bandit.svg' },
      { slug: 'secrets-store-csi', label: 'Secrets Store CSI', glyph: 'lock', icon: '/icons/tools/secrets-store-csi.svg' },
    ],
  },
  {
    id: 'os',
    label: 'OS / Virtualization',
    accent: 'var(--cat-os)',
    services: [
      { slug: 'linux', label: 'Linux', glyph: 'console', icon: '/icons/tools/linux.svg' },
      { slug: 'ubuntu', label: 'Ubuntu', glyph: 'console', icon: '/icons/tools/ubuntu.svg' },
      { slug: 'rocky-linux', label: 'Rocky Linux', glyph: 'console', icon: '/icons/tools/rocky-linux.svg' },
      { slug: 'amazon-linux', label: 'Amazon Linux', glyph: 'console', icon: '/icons/tools/amazon-linux.svg' },
      { slug: 'vmware', label: 'VMware', glyph: 'server', icon: '/icons/tools/vmware.svg' },
    ],
  },
  {
    id: 'collab',
    label: 'Dev & Collaboration',
    accent: 'var(--cat-collab)',
    services: [
      { slug: 'git', label: 'Git', glyph: 'git-branch', icon: '/icons/tools/git.svg' },
      { slug: 'github', label: 'GitHub', glyph: 'git-branch', icon: '/icons/tools/github.svg' },
      { slug: 'vscode', label: 'VS Code', glyph: 'code', icon: '/icons/tools/vs-code.svg' },
      { slug: 'notion', label: 'Notion', glyph: 'archive', icon: '/icons/tools/notion.svg' },
      { slug: 'jira', label: 'Jira', glyph: 'check-list', icon: '/icons/tools/jira.svg' },
      { slug: 'slack', label: 'Slack', glyph: 'bell', icon: '/icons/tools/slack.svg' },
      { slug: 'discord', label: 'Discord', glyph: 'bell', icon: '/icons/tools/discord.svg' },
      { slug: 'telegram', label: 'Telegram', glyph: 'bell', icon: '/icons/tools/telegram.svg' },
    ],
  },
]

// One icon in the converged honeycomb holds the spotlight at a time, rather
// than every icon lighting itself simultaneously.
const SPOTLIGHT_MS = 1900
// The panel label's largest size; long category names shrink below it.
const WM_MAX = 92
// Roughly how long the icons take to fly in and settle — see SkillField.
const CONVERGE_MS = 1100
// Seconds after the view's entrance starts before a category is picked at
// random: long enough for the rows and the ambient field to arrive first.
const AUTO_PICK_AFTER = 1.1
// How long each category holds the stage before the next one, in ms.
const ROTATE_MS = 6000

export default function SkillsHoneycomb({ baseDelay = 0 }) {
  const reduceMotion = useReducedMotion()
  // Shares the band's single trigger so the panel never starts filling in
  // while the "Skills" heading is still sliding across it.
  const inView = useContext(BandReveal)

  // Opens as the ambient field of every icon, then, once the section is on
  // screen and its entrance has played, pulls one category together at
  // random, so the stage shows a real stack without waiting for a click.
  // After that it moves on to another random category every few seconds,
  // holding still while the pointer is over the list or the stage, or the
  // section is off screen. A reader's own click stops it for good.
  const [activeId, setActiveId] = useState(null)
  const active = GROUPS.find((g) => g.id === activeId) ?? null
  const rootRef = useRef(null)
  const userPicked = useRef(false)
  const hovering = useRef(false)
  const onScreen = useRef(true)
  const lastChange = useRef(0)

  const randomOther = (cur) => {
    const pool = GROUPS.filter((g) => g.id !== cur)
    return pool[Math.floor(Math.random() * pool.length)].id
  }

  // The first pick, after the entrance.
  useEffect(() => {
    if (!inView || userPicked.current) return undefined
    const t = setTimeout(() => {
      if (userPicked.current) return
      lastChange.current = performance.now()
      setActiveId((cur) => cur ?? randomOther(null))
    }, reduceMotion ? 0 : (baseDelay + AUTO_PICK_AFTER) * 1000)
    return () => clearTimeout(t)
  }, [inView, reduceMotion, baseDelay])

  // The rotation. With motion reduced, the first pick simply stays.
  useEffect(() => {
    if (!inView || reduceMotion) return undefined
    const el = rootRef.current
    const io = new IntersectionObserver(([e]) => {
      onScreen.current = e.isIntersecting
    })
    if (el) io.observe(el)
    const tick = setInterval(() => {
      if (userPicked.current || hovering.current || !onScreen.current || !lastChange.current) return
      if (performance.now() - lastChange.current < ROTATE_MS) return
      lastChange.current = performance.now()
      setActiveId((cur) => randomOther(cur))
    }, 250)
    return () => {
      clearInterval(tick)
      io.disconnect()
    }
  }, [inView, reduceMotion])

  const choose = (id) => {
    userPicked.current = true
    setActiveId((cur) => (cur === id ? null : id))
  }
  const holdRotation = () => {
    hovering.current = true
  }
  // Leaving restarts the wait, so the current stack gets its full turn.
  const releaseRotation = () => {
    hovering.current = false
    lastChange.current = performance.now()
  }

  // The panel's big outlined label names the chosen category, sized from a
  // real measurement of its text so long names never clip at the edge.
  const catName = active?.label ?? 'All tools'
  const panelRef = useRef(null)
  const [wmSize, setWmSize] = useState(WM_MAX)
  useLayoutEffect(() => {
    const panel = panelRef.current
    if (!panel) return undefined
    const probe = document.createElement('span')
    probe.className = 'honeycomb__wm-probe'
    probe.textContent = catName
    document.body.appendChild(probe)
    const size = () => {
      const w = probe.getBoundingClientRect().width
      if (w) setWmSize(Math.min(WM_MAX, Math.floor((100 * (panel.clientWidth - 60)) / w)))
    }
    size()
    const ro = new ResizeObserver(size)
    ro.observe(panel)
    document.fonts?.ready.then(size)
    return () => {
      ro.disconnect()
      probe.remove()
    }
  }, [catName])

  // Index of the single spotlit icon within the converged honeycomb.
  const [spot, setSpot] = useState(null)
  // Held in a ref so the next pick can read the previous one without the
  // updater itself being random — StrictMode double-invokes updaters, and an
  // impure one would roll the dice twice per tick.
  const spotRef = useRef(null)

  useEffect(() => {
    // Nothing selected means nothing converged, so there's no cluster for a
    // spotlight to walk around.
    if (reduceMotion || !inView || !active) {
      setSpot(null)
      return
    }
    const count = active.services.length
    function next() {
      const prev = spotRef.current
      let i
      do {
        i = Math.floor(Math.random() * count)
      } while (prev !== null && i === prev && count > 1)
      spotRef.current = i
      setSpot(i)
    }
    spotRef.current = null
    // Holds off until the cluster has actually assembled, so the first
    // label doesn't appear over an icon still in flight.
    let interval
    const lead = setTimeout(() => {
      next()
      interval = setInterval(next, SPOTLIGHT_MS)
    }, CONVERGE_MS)
    return () => {
      clearTimeout(lead)
      clearInterval(interval)
    }
  }, [reduceMotion, inView, active])

  return (
    <motion.div
      ref={rootRef}
      onPointerEnter={holdRotation}
      onPointerLeave={releaseRotation}
      className="honeycomb"
      style={{ '--wm-c': active?.accent ?? 'var(--cat-cloud)' }}
      initial="hidden"
      animate={inView ? 'visible' : 'hidden'}
      variants={{
        hidden: {},
        visible: {
          transition: {
            delayChildren: reduceMotion ? 0 : baseDelay,
            staggerChildren: reduceMotion ? 0 : 0.12,
          },
        },
      }}
    >
      {/* Toggles, not tabs: with nothing selected the panel belongs to no
          category, and picking the selected one again returns it there. */}
      <motion.div
        className="cat-tabs"
        role="group"
        aria-label="Skill categories"
        variants={{
          hidden: { opacity: reduceMotion ? 1 : 0, y: reduceMotion ? 0 : 14 },
          visible: { opacity: 1, y: 0, transition: { duration: reduceMotion ? 0 : 0.4, ease: 'easeOut' } },
        }}
      >
        {GROUPS.map((g, i) => {
          const selected = g.id === activeId
          return (
            <button
              key={g.id}
              type="button"
              aria-pressed={selected}
              className={`cat-tab${selected ? ' cat-tab--on' : ''}`}
              style={{ '--tab-accent': g.accent, '--i': i }}
              onClick={() => choose(g.id)}
            >
              {g.label}
              <span className="cat-tab__bar" aria-hidden="true" />
            </button>
          )
        })}
      </motion.div>

      <motion.div
        ref={panelRef}
        className="honeycomb__panel"
        data-cat={catName}
        style={{ '--wm-fs': `${wmSize}px` }}
        variants={{
          hidden: { opacity: reduceMotion ? 1 : 0, y: reduceMotion ? 0 : 24, scale: reduceMotion ? 1 : 0.97 },
          visible: {
            opacity: 1,
            y: 0,
            scale: 1,
            transition: { duration: reduceMotion ? 0 : 0.5, ease: 'easeOut' },
          },
        }}
      >
        <SkillField groups={GROUPS} activeId={activeId} spotIndex={spot} />
      </motion.div>
    </motion.div>
  )
}
