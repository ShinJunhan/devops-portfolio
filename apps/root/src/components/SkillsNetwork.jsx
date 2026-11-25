import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { device, envelope, ENVELOPE_COLORS, LINK_LIGHT } from './HeroNetwork.jsx'

// Skills background, and the link into the band after it. The two device
// columns carry on down both margins from Projects, a separator cable runs
// above the section and drops into the view toggle, and on the soft view the
// five qualities sit in a dotted subnet whose bus runs straight from the left
// column to the right one. Below the section, both columns feed a router that
// delivers into the portfolio button. Rests dim and wakes in the outer fifth,
// like every other section's network; the icon under the pointer names itself.
//
// One loop for all of it: everything that does not move is drawn once into
// cached layers, geometry is measured only when something changes (resize,
// view switch, hover), and the loop runs at 30 fps and pauses off screen.

const TOPOLOGY_MIN_WIDTH = 1100
const COLUMN_X = 76 // distance of each device column from its edge
const Y_SEP = 30 // the separator cable above the section
const LINK_OFF = 40 // the link layer starts this far above the CTA band
const ROUTER_RISE = 80 // the router sits this far above the button it feeds
// The router's drawn half width and half height (HeroNetwork's device()).
const ROUTER_RX = 19
const ROUTER_RY = 13
const GLOW_MS = 1400 // matches the cta-glow animation in skills.css
// How far either side of a device column the pointer still wakes the layer.
const WAKE_REACH = 48
const SAGE = '94,122,92'
// Half the drawn width of the icons the soft-skills bus plugs into.
const ICON_HALF = { lock: 12, coins: 17 }
const QUALITY_VARS = ['--soft-leadership', '--soft-communication', '--soft-adaptability', '--soft-budget', '--soft-conflict']

const FILL = 'rgb(33,111,186)'
const EDGE = 'rgb(28,96,168)'
const GREY = 'rgb(112,132,156)'
const AMBER = 'rgb(214,150,40)'
const AMBER_EDGE = 'rgb(170,110,20)'

// Left: what I build with. Right: how I work with people. Fractions of the
// section's height.
const SIDES = [
  [
    { t: 'terminal', y: 0.27, name: 'TERMINAL' },
    { t: 'container', y: 0.45, name: 'CONTAINERS' },
    { t: 'gear', y: 0.63, name: 'CI/CD PIPELINE' },
    { t: 'lock', y: 0.848, name: 'SECRETS VAULT' },
  ],
  [
    { t: 'chat', y: 0.27, name: 'TEAM CHAT' },
    { t: 'team', y: 0.45, name: 'STANDUP' },
    { t: 'bulb', y: 0.63, name: 'IDEA BOARD' },
    { t: 'coins', y: 0.848, name: 'BUDGET' },
  ],
]

function icon(c, t, x, y) {
  c.save()
  c.lineWidth = 1.4
  c.lineJoin = 'round'
  c.lineCap = 'round'
  const white = '#fff'
  const body = (fill, edge) => {
    c.fillStyle = fill
    c.strokeStyle = edge || EDGE
    c.fill()
    c.stroke()
  }
  if (t === 'terminal') {
    c.beginPath(); c.roundRect(x - 18, y - 13, 36, 26, 4); body('rgb(31,46,68)', 'rgb(20,30,46)')
    c.strokeStyle = 'rgb(80,200,120)'; c.beginPath(); c.moveTo(x - 11, y - 5); c.lineTo(x - 5, y); c.lineTo(x - 11, y + 5); c.stroke()
    c.strokeStyle = white; c.beginPath(); c.moveTo(x - 2, y + 5); c.lineTo(x + 9, y + 5); c.stroke()
  }
  if (t === 'container') {
    c.beginPath(); c.roundRect(x - 19, y - 11, 38, 22, 2); body(FILL)
    c.strokeStyle = white; c.beginPath()
    for (let k = -12; k <= 12; k += 6) { c.moveTo(x + k, y - 7); c.lineTo(x + k, y + 7) }
    c.stroke()
  }
  if (t === 'gear') {
    c.beginPath()
    for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8; const r = i % 2 ? 11 : 15; c.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)) }
    c.closePath(); body(FILL)
    c.fillStyle = white; c.beginPath(); c.arc(x, y, 4.5, 0, Math.PI * 2); c.fill()
  }
  if (t === 'lock') {
    c.strokeStyle = EDGE; c.lineWidth = 2.6; c.beginPath(); c.arc(x, y - 5, 7, Math.PI, 0); c.lineTo(x + 7, y); c.moveTo(x - 7, y - 5); c.lineTo(x - 7, y); c.stroke()
    c.lineWidth = 1.4; c.beginPath(); c.roundRect(x - 12, y - 1, 24, 17, 3); body(AMBER, AMBER_EDGE)
    c.fillStyle = white; c.beginPath(); c.arc(x, y + 6, 2.4, 0, Math.PI * 2); c.fill(); c.fillRect(x - 1, y + 7, 2, 5)
  }
  if (t === 'chat') {
    c.beginPath(); c.roundRect(x - 18, y - 13, 24, 17, 5); c.moveTo(x - 12, y + 4); c.lineTo(x - 15, y + 10); c.lineTo(x - 7, y + 4); body(FILL)
    c.beginPath(); c.roundRect(x - 4, y - 3, 22, 15, 5); c.moveTo(x + 12, y + 12); c.lineTo(x + 15, y + 17); c.lineTo(x + 7, y + 12); body(GREY, 'rgb(90,108,130)')
    c.fillStyle = white
    ;[-12, -6, 0].forEach((k) => { c.beginPath(); c.arc(x + k, y - 4.5, 1.6, 0, Math.PI * 2); c.fill() })
  }
  if (t === 'team') {
    ;[[-11, GREY], [11, GREY], [0, FILL]].forEach(([k, f]) => {
      c.beginPath(); c.arc(x + k, y - 7, 5, 0, Math.PI * 2); body(f)
      c.beginPath(); c.arc(x + k, y + 12, 9, Math.PI, 0); c.closePath(); body(f)
    })
  }
  if (t === 'bulb') {
    c.beginPath(); c.arc(x, y - 4, 11, Math.PI * 0.8, Math.PI * 2.2); c.lineTo(x + 5, y + 10); c.lineTo(x - 5, y + 10); c.closePath(); body(AMBER, AMBER_EDGE)
    c.fillStyle = GREY; c.fillRect(x - 5, y + 11, 10, 5)
    c.strokeStyle = white; c.beginPath(); c.moveTo(x - 3, y + 2); c.lineTo(x, y - 4); c.lineTo(x + 3, y + 2); c.stroke()
  }
  if (t === 'coins') {
    ;[[8, -2], [3, 3], [-2, 8]].forEach(([dy, dx]) => { c.beginPath(); c.ellipse(x + dx - 3, y + dy - 6, 12, 5, 0, 0, Math.PI * 2); body(AMBER, AMBER_EDGE) })
    c.fillStyle = white; c.font = '700 8px "Chivo Mono", monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('₩', x - 5, y - 4)
  }
  c.restore()
}

// A point a fraction `f` of the way along a polyline.
function along(pts, f) {
  const seg = []
  let tot = 0
  for (let i = 1; i < pts.length; i++) {
    const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])
    seg.push(d)
    tot += d
  }
  let k = f * tot
  for (let i = 0; i < seg.length; i++) {
    if (k <= seg[i]) {
      const u = seg[i] ? k / seg[i] : 0
      return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u]
    }
    k -= seg[i]
  }
  return pts[pts.length - 1]
}

const rel = (host, r) => {
  const o = host.getBoundingClientRect()
  return {
    l: r.left - o.left, r: r.right - o.left, t: r.top - o.top, b: r.bottom - o.top,
    cx: (r.left + r.right) / 2 - o.left, cy: (r.top + r.bottom) / 2 - o.top, w: r.width, h: r.height,
  }
}

// The same box as rel(), from layout offsets instead of the screen, so any
// transform on the element or its ancestors (an entrance slide) is ignored.
const layoutRel = (host, el) => {
  let l = 0
  let t = 0
  for (let n = el; n && n !== host; n = n.offsetParent) {
    l += n.offsetLeft
    t += n.offsetTop
  }
  const w = el.offsetWidth
  const h = el.offsetHeight
  return { l, r: l + w, t, b: t + h, cx: l + w / 2, cy: t + h / 2, w, h }
}

const rgbOf = (hex) => {
  const h = (hex || '#5E7A5C').trim().replace('#', '')
  return [0, 2, 4].map((o) => parseInt(h.slice(o, o + 2), 16)).join(',')
}

export default function SkillsNetwork({ hostRef }) {
  const netRef = useRef(null)
  const bgRef = useRef(null)
  const linkRef = useRef(null)
  const [band, setBand] = useState(null)

  // The link layer lives in the band after this section, which React does
  // not own from here, so it is portalled in once that band exists.
  useEffect(() => {
    const next = hostRef.current?.nextElementSibling
    if (next?.classList.contains('band')) setBand(next)
  }, [hostRef])

  useEffect(() => {
    const sec = hostRef.current
    const netC = netRef.current
    const bgC = bgRef.current
    const linkC = linkRef.current
    if (!sec || !netC || !bgC || !band || !linkC) return undefined
    band.classList.add('band--skills-link')
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const DPR = window.devicePixelRatio || 1
    const netCache = document.createElement('canvas')
    const linkCache = document.createElement('canvas')
    const btn = band.querySelector('a.cta-button')

    let W = 0
    let H = 0
    let LW = 0
    let LH = 0
    let G = null
    let focus = -2
    let raf = 0
    let pend = 0
    let last = 0
    let pointer = null
    let hoverBtn = false
    let lastF = [0, 0]
    let lastHit = -1e9
    let hitTimer = 0
    const onScreen = { s: true, b: true }

    const fit = (c, w, h, css) => {
      c.width = Math.round(w * DPR)
      c.height = Math.round(h * DPR)
      if (css) { c.style.width = `${w}px`; c.style.height = `${h}px` }
      const x = c.getContext('2d')
      x.setTransform(DPR, 0, 0, DPR, 0, 0)
      return x
    }
    const wireOf = () => getComputedStyle(sec).getPropertyValue('--sk-wire').trim() || '31,46,68'
    const groundOf = () => getComputedStyle(sec).getPropertyValue('--sk-ground').trim() || '#FDFBF7'
    const line = (c, pts, a, w = 1.3, dash) => {
      c.strokeStyle = typeof a === 'number' ? `rgba(${G?.wire || '31,46,68'},${a})` : a
      c.lineWidth = w
      if (dash) c.setLineDash(dash)
      c.beginPath()
      pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
      c.stroke()
      c.setLineDash([])
    }
    const dot = (c, x, y, r = 3.4, f = LINK_LIGHT) => {
      c.fillStyle = f
      c.beginPath()
      c.arc(x, y, r, 0, Math.PI * 2)
      c.fill()
    }

    function measure() {
      W = sec.clientWidth
      H = sec.clientHeight
      LW = band.clientWidth
      LH = band.clientHeight + LINK_OFF
      fit(bgC, W, H, true)
      fit(netC, W, H, true)
      fit(netCache, W, H, false)
      fit(linkC, LW, LH, true)
      fit(linkCache, LW, LH, false)
      const g = {
        on: W >= TOPOLOGY_MIN_WIDTH,
        soft: sec.dataset.view === 'soft',
        xs: [COLUMN_X, W - COLUMN_X],
        wire: wireOf(),
        ground: groundOf(),
      }
      const sw = sec.querySelector('.skills-toggle')
      const tt = sec.querySelector('#skills-tab-technical')
      const ts = sec.querySelector('#skills-tab-soft')
      if (sw && tt && ts) {
        const a = rel(sec, tt.getBoundingClientRect())
        const b = rel(sec, ts.getBoundingClientRect())
        g.jx = (a.r + b.l) / 2
        g.jy = rel(sec, sw.getBoundingClientRect()).t + 6
      }
      const tag = sec.querySelector('.skills-tag')
      if (tag && g.jx != null) {
        tag.style.left = `${g.jx - 18}px`
        tag.style.top = `${Y_SEP}px`
      }
      const word = sec.querySelector('.skills-word')
      g.wordB = word ? rel(sec, word.getBoundingClientRect()).b : 0
      g.items = SIDES.flatMap((col, k) => col.map((d) => ({ ...d, x: g.xs[k], y: d.y * H })))

      // Soft view: the qualities' labels, the chart, and the subnet around them.
      const svg = sec.querySelector('.radar__stage svg')
      const labels = [...sec.querySelectorAll('.radar__label')]
      // The chart grows in when the soft view opens. Measured mid-growth,
      // the subnet came out small and then jumped to full size, so until
      // the chart has settled the soft background waits, hidden, and is
      // measured again; once settled it fades in at its final size.
      const chart = sec.querySelector('.radar__chart')
      const cs0 = chart && getComputedStyle(chart)
      const settling = !!cs0 && ((cs0.transform !== 'none' && cs0.transform !== 'matrix(1, 0, 0, 1, 0, 0)') || parseFloat(cs0.opacity) < 0.999)
      bgC.classList.toggle('is-waiting', g.soft && (settling || !labels.length))
      if (g.soft && (settling || !labels.length)) setTimeout(soon, 80)
      if (g.soft && !settling && svg && labels.length) {
        const c = rel(sec, svg.getBoundingClientRect())
        const cs = getComputedStyle(sec)
        g.L = labels.map((l, i) => {
          const p = rel(sec, l.getBoundingClientRect())
          const dx = p.cx - c.cx
          const dy = p.cy - c.cy
          const d = Math.hypot(dx, dy) || 1
          return { ...p, ux: dx / d, uy: dy / d, rgb: rgbOf(cs.getPropertyValue(QUALITY_VARS[i])) }
        })
        const xs = g.L.flatMap((l) => [l.l, l.r])
        const ys = g.L.flatMap((l) => [l.t, l.b])
        g.x0 = Math.min(...xs, c.l) - 70
        g.x1 = Math.max(...xs, c.r) + 70
        g.y0 = Math.min(...ys, c.t) - 50
        const bus = Math.max(...ys, c.b) + 64 - 22
        // The bus runs straight across, and the region's bottom edge sits on
        // it. The bottom pair of side icons (vault and budget) are seated on
        // the bus, and the bus runs from one icon's edge to the other's, so
        // it reads as a cable plugged into both.
        g.bus = bus
        g.y1 = bus
        g.items.forEach((it) => {
          if (it.t === 'lock' || it.t === 'coins') it.y = bus
        })
        g.xa = COLUMN_X + ICON_HALF.lock
        g.xb = W - COLUMN_X - ICON_HALF.coins
      }

      // The buttons slide in on their own entrance, so they are placed from
      // their layout offsets, which ignore that transform. Measured from the
      // screen, they read up to 20px low and the router, its drop, and the
      // dashed spare route all landed below the buttons they meet.
      const btns = band.querySelectorAll('a.cta-button')
      if (btns[0]) {
        const b = layoutRel(band, btns[0])
        b.t += LINK_OFF; b.b += LINK_OFF; b.cy += LINK_OFF
        g.btn = b
        g.ry = b.t - ROUTER_RISE
      }
      if (btns[1]) {
        const b2 = layoutRel(band, btns[1])
        b2.cy += LINK_OFF
        g.btn2 = b2
      }
      G = g
      focus = -2
      paintStatic()
      paintBg()
      if (still) frame(performance.now(), true)
    }

    function paintStatic() {
      const g = G
      const n = netCache.getContext('2d')
      n.clearRect(0, 0, W, H)
      const l = linkCache.getContext('2d')
      l.clearRect(0, 0, LW, LH)
      if (!g.on || g.jx == null) return
      // Side columns, the separator, the drop into the toggle, and the icons.
      // The columns come down from Projects and end at the vault and budget
      // icons; below them nothing runs on, the feed carries on from the
      // centre instead.
      const lockAt = g.items.find((it) => it.t === 'lock')
      g.busY = g.soft && g.bus != null ? g.bus : lockAt?.y
      const colEnd = g.busY ?? H
      g.xs.forEach((x) => line(n, [[x, 0], [x, colEnd]], 0.5))
      line(n, [[g.xs[0], Y_SEP], [g.xs[1], Y_SEP]], 0.6, 1.4)
      line(n, [[g.jx, Y_SEP], [g.jx, g.jy]], 0.7, 1.4)
      ;[[g.xs[0], Y_SEP], [g.xs[1], Y_SEP], [g.jx, Y_SEP]].forEach(([x, y]) => dot(n, x, y))
      g.items.forEach((it) => {
        n.fillStyle = g.ground
        n.fillRect(it.x - 22, it.y - 20, 44, 40)
        icon(n, it.t, it.x, it.y)
      })
      // The vault-to-budget cable, in both views, drawn over the icons'
      // backing so it meets both icons edge to edge, and a drop from its
      // centre straight down out of the section toward the router below.
      // Stronger than on the background, since this whole layer rests dim.
      g.xa = COLUMN_X + ICON_HALF.lock
      g.xb = W - COLUMN_X - ICON_HALF.coins
      if (g.busY != null) {
        line(n, [[g.xa, g.busY], [g.xb, g.busY]], 0.6, 1.2)
        if (g.btn) {
          // Stops where the band's layer begins, which draws the rest. Drawn
          // on both, the overlap read as a darker, thicker stretch.
          line(n, [[g.btn.cx, g.busY], [g.btn.cx, H - LINK_OFF]], 0.6, 1.2)
          dot(n, g.btn.cx, g.busY)
        }
      }
      // The link band: that drop carries on straight down into the router,
      // a short link from the router into the button, and a dashed spare
      // route to the second button.
      if (g.btn) {
        const b = g.btn
        const cx = b.cx
        const ry = g.ry
        g.routes = true
        line(l, [[cx, 0], [cx, ry - ROUTER_RY]], 0.6, 1.2)
        line(l, [[cx, ry + ROUTER_RY], [cx, b.t]], 0.6, 1.2)
        if (g.btn2) {
          g.spare = [[cx + ROUTER_RX - 2, ry + 6], [b.r + 22, ry + 6], [b.r + 22, g.btn2.cy], [g.btn2.r, g.btn2.cy]]
          line(l, g.spare, 0.3, 1.2, [4, 5])
          dot(l, g.btn2.r, g.btn2.cy, 3)
        }
        device(l, { t: 'router', x: cx, y: ry, name: 'DEVOPS' }, 0.95, g.wire, false, LW)
        l.fillStyle = `rgba(${g.wire},.6)`
        l.font = '500 11px "Chivo Mono", monospace'
        // Beside the router rather than above it, where the feed now runs.
        l.textAlign = 'right'
        l.textBaseline = 'middle'
        l.fillText('devops.junhanshin.com', cx - 32, ry + 1)
      }
    }

    function paintBg() {
      const g = G
      const c = bgC.getContext('2d')
      c.clearRect(0, 0, W, H)
      if (!g.soft || !g.L) return
      const L = g.L
      // A soft pool of each quality's color behind its label, brighter for
      // the one in focus.
      L.forEach((l, i) => {
        const on = i === focus
        const gx = l.cx + l.ux * 40
        const gy = l.cy + l.uy * 40
        const r = on ? 230 : 190
        const a = on ? 0.26 : 0.12
        const gr = c.createRadialGradient(gx, gy, 0, gx, gy, r)
        gr.addColorStop(0, `rgba(${l.rgb},${a})`)
        gr.addColorStop(1, `rgba(${l.rgb},0)`)
        c.fillStyle = gr
        c.fillRect(gx - r, gy - r, r * 2, r * 2)
      })
      if (!g.on) return
      // The subnet: a dotted region tagged SOFT SKILLS, each quality dropped
      // onto one straight bus along its bottom edge.
      const { x0, x1, y0, y1, bus } = g
      c.fillStyle = `rgba(${SAGE},.05)`
      c.beginPath()
      c.roundRect(x0, y0, x1 - x0, y1 - y0, 14)
      c.fill()
      c.setLineDash([2, 4])
      c.strokeStyle = `rgba(${SAGE},.5)`
      c.lineWidth = 1.2
      c.stroke()
      c.setLineDash([])
      c.font = '600 11px "Chivo Mono", monospace'
      const tw = c.measureText('SOFT SKILLS').width + 22
      c.fillStyle = g.ground
      c.beginPath()
      c.roundRect(x0 + 22, y0 - 11, tw, 22, 4)
      c.fill()
      c.strokeStyle = `rgba(${SAGE},.6)`
      c.lineWidth = 1
      c.stroke()
      c.fillStyle = `rgb(${SAGE})`
      c.textAlign = 'left'
      c.textBaseline = 'middle'
      c.fillText('SOFT SKILLS', x0 + 33, y0 + 0.5)
      L.forEach((l, i) => {
        const on = i === focus
        line(c, [[l.cx, l.b + 6], [l.cx, bus]], on ? `rgba(${l.rgb},.7)` : `rgba(${g.wire},.18)`, 1.2, [2, 4])
        dot(c, l.cx, bus, 3.4, `rgba(${l.rgb},${on ? 1 : 0.6})`)
      })
    }

    function frame(now, once) {
      if (!once) raf = requestAnimationFrame(frame)
      if (!G || (!once && (!(onScreen.s || onScreen.b) || now - last < 33))) return
      last = now
      const g = G
      // Two envelopes, one sent from the vault icon and one from the budget
      // icon, half a lap apart: each runs along the cable to its centre,
      // turns down the drop, and is taken in just above the router. The
      // route crosses from the section's layer into the band's at the seam
      // where the band's layer begins.
      const seam = H - LINK_OFF
      const trips = []
      if (!still && g.on && g.btn && g.busY != null && g.xa != null) {
        const yEnd = seam + g.ry - ROUTER_RY - 8
        for (const k of [0, 1]) {
          const f = ((now / (hoverBtn ? 2600 : 6500)) + k * 0.5) % 1
          const path = [[k === 0 ? g.xa + 8 : g.xb - 8, g.busY], [g.btn.cx, g.busY], [g.btn.cx, yEnd]]
          const [px, py] = along(path, f)
          trips.push({ k, px, py })
          // Arriving at the router makes the button glow once. The glow is
          // the button's own (CSS), so it is always centred on it.
          if (f < lastF[k]) {
            lastHit = now
            if (btn) {
              btn.classList.remove('cta-button--hit')
              void btn.offsetWidth
              btn.classList.add('cta-button--hit')
              clearTimeout(hitTimer)
              hitTimer = setTimeout(() => btn.classList.remove('cta-button--hit'), GLOW_MS)
            }
          }
          lastF[k] = f
        }
      }
      // The focused quality changes the background only when it changes.
      if (g.soft) {
        const labels = [...sec.querySelectorAll('.radar__label')]
        const i = labels.findIndex((l) => l.classList.contains('is-focus'))
        if (i !== focus) { focus = i; paintBg() }
      }
      if (onScreen.s && g.on && g.jx != null) {
        const n = netC.getContext('2d')
        n.clearRect(0, 0, W, H)
        n.drawImage(netCache, 0, 0, W, H)
        if (!still) {
          const edge = `rgba(${g.wire},.65)`
          const soft = `rgba(${g.wire},.55)`
          {
            // Down the drop only as far as just above the toggle, never onto its words.
            const [px, py] = along([[g.xs[0], Y_SEP], [g.jx, Y_SEP], [g.jx, g.jy - 14]], (now / 6000) % 1)
            envelope(n, px, py, 13, 9, ENVELOPE_COLORS[0], edge)
          }
          g.xs.forEach((x, k) => {
            const y = Y_SEP + (((now / 9000) + k * 0.5) % 1) * ((g.busY ?? H) - 24 - Y_SEP)
            if (!g.items.some((it) => it.x === x && Math.abs(it.y - y) < 22)) envelope(n, x, y, 12, 8, ENVELOPE_COLORS[k + 1], soft)
          })
          for (const t of trips) if (t.py < seam) envelope(n, t.px, t.py, 13, 9, ENVELOPE_COLORS[t.k * 2], edge)
        }
        const hov = pointer && g.items.find((it) => Math.hypot(it.x - pointer[0], it.y - pointer[1]) < 34)
        if (hov) {
          const side = hov.x < W / 2 ? 1 : -1
          n.save()
          n.translate(hov.x + side * 30, hov.y)
          n.rotate(-Math.PI / 2)
          n.fillStyle = `rgba(${g.wire},.85)`
          n.font = '10px "Chivo Mono", monospace'
          n.textAlign = 'center'
          n.textBaseline = 'middle'
          n.fillText(hov.name, 0, 0)
          n.restore()
        }
      }
      if (onScreen.b && g.on && g.btn && g.routes) {
        const l = linkC.getContext('2d')
        l.clearRect(0, 0, LW, LH)
        l.drawImage(linkCache, 0, 0, LW, LH)
        if (still) return
        const b = g.btn
        for (const t of trips) if (t.py >= seam) envelope(l, t.px, t.py - seam, 13, 9, ENVELOPE_COLORS[t.k * 2], `rgba(${g.wire},.65)`)
        if (g.spare) {
          const [px, py] = along(g.spare, (now / 8000) % 1)
          // Hidden while still at the router, so it never sits on top of it.
          if (px > g.btn.cx + ROUTER_RX + 10) {
            l.globalAlpha = 0.75
            envelope(l, px, py, 11, 8, ENVELOPE_COLORS[3], `rgba(${g.wire},.55)`)
            l.globalAlpha = 1
          }
        }
        const h = now - lastHit
        if (h < 1600) {
          const u = h / 1600
          l.save()
          l.globalAlpha = Math.min(1, (1 - u) * 2.2)
          l.fillStyle = 'rgb(43,128,105)'
          l.font = '600 11px "Chivo Mono", monospace'
          l.textAlign = 'left'
          l.textBaseline = 'middle'
          l.fillText('200 OK', b.cx + 32, g.ry - 4 - u * 14)
          l.restore()
        }
      }
    }

    const onMove = (e) => {
      const o = sec.getBoundingClientRect()
      pointer = [e.clientX - o.left, e.clientY - o.top]
      // Awake only out in the side margins, past the content: the toggle and
      // the word sit inside a fixed outer fifth, and crossing them would
      // flip the layer on and off.
      // Also awake right along each device column, which on a narrower
      // screen runs inside the content's edge: pointing at an icon must
      // always wake the layer and show its name at full strength.
      const inner = sec.querySelector('.skills-band__inner')?.getBoundingClientRect()
      const nearColumn = pointer[0] < COLUMN_X + WAKE_REACH || pointer[0] > W - COLUMN_X - WAKE_REACH
      const awake = nearColumn || (inner
        ? e.clientX < inner.left || e.clientX > inner.right
        : pointer[0] < W * 0.2 || pointer[0] > W * 0.8)
      setAwake(awake)
      if (still) frame(performance.now(), true)
    }
    const onLeave = () => {
      pointer = null
      setAwake(false)
      if (still) frame(performance.now(), true)
    }
    // The band's layer and the section's are one network now (the feed runs
    // from one into the other), so they wake and rest together: in the
    // section's margins, in the band's margins, or on the button they feed.
    const setAwake = (on) => {
      netC.classList.toggle('is-awake', on)
      linkC.classList.toggle('is-awake', on)
    }
    const onBandMove = (e) => {
      const o = band.getBoundingClientRect()
      const x = e.clientX - o.left
      const edge = COLUMN_X + 40
      setAwake(hoverBtn || x < edge || x > o.width - edge)
    }
    const onBandLeave = () => setAwake(false)
    const onBtnEnter = () => {
      hoverBtn = true
      setAwake(true)
    }
    const onBtnLeave = () => { hoverBtn = false }
    sec.addEventListener('pointermove', onMove, { passive: true })
    sec.addEventListener('pointerleave', onLeave)
    btn?.addEventListener('mouseenter', onBtnEnter)
    btn?.addEventListener('mouseleave', onBtnLeave)
    band.addEventListener('pointermove', onBandMove, { passive: true })
    band.addEventListener('pointerleave', onBandLeave)

    const io = new IntersectionObserver((es) => es.forEach((e) => { onScreen[e.target === sec ? 's' : 'b'] = e.isIntersecting }))
    io.observe(sec)
    io.observe(band)
    const soon = () => { clearTimeout(pend); pend = setTimeout(measure, 120) }
    const ro = new ResizeObserver(soon)
    ro.observe(sec)
    ro.observe(band)
    // A view switch or a new hover focus changes what is measured.
    const mo = new MutationObserver(() => { soon(); setTimeout(soon, 700) })
    mo.observe(sec, { attributes: true, attributeFilter: ['data-view'] })
    // With motion reduced there is no loop to notice a new hover focus, so
    // the focus change repaints the background directly.
    const focusMo = still ? new MutationObserver(() => frame(performance.now(), true)) : null
    focusMo?.observe(sec, { subtree: true, attributes: true, attributeFilter: ['class'] })
    document.fonts?.ready.then(soon)
    measure()
    if (!still) raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(pend)
      clearTimeout(hitTimer)
      io.disconnect()
      ro.disconnect()
      mo.disconnect()
      focusMo?.disconnect()
      sec.removeEventListener('pointermove', onMove)
      sec.removeEventListener('pointerleave', onLeave)
      btn?.removeEventListener('mouseenter', onBtnEnter)
      btn?.removeEventListener('mouseleave', onBtnLeave)
      band.removeEventListener('pointermove', onBandMove)
      band.removeEventListener('pointerleave', onBandLeave)
      btn?.classList.remove('cta-button--hit')
      band.classList.remove('band--skills-link')
    }
  }, [hostRef, band])

  return (
    <>
      <canvas ref={bgRef} className="skills-net skills-net--bg" aria-hidden="true" />
      <canvas ref={netRef} className="skills-net skills-net--cables" aria-hidden="true" />
      {band && createPortal(<canvas ref={linkRef} className="skills-net skills-net--link" aria-hidden="true" />, band)}
    </>
  )
}
