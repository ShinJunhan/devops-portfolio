import { useEffect, useRef } from 'react'

// The hero's background: a faint network mesh with a small Packet Tracer
// style topology in each side margin. Everything on the canvas fades out as
// it nears the hero's text, measured from the live text extents of every
// element marked data-net-avoid, so it never sits under a word. The whole
// layer rests dim and only wakes to full strength while the pointer is in
// the outer fifth of either side, so it stays out of the way while reading.

export const ENVELOPE_COLORS = ['rgb(232,170,40)', 'rgb(70,170,230)', 'rgb(200,80,170)', 'rgb(80,190,110)']
export const LINK_LIGHT = 'rgb(46,180,80)'
// Below this width the side margins are too narrow for the devices, so only
// the mesh is drawn.
const TOPOLOGY_MIN_WIDTH = 1100
const TEXT_PAD = 16
const MESH_CLEAR = 120
const LINK_CLEAR = 90

// Deterministic, so the mesh keeps the same shape across reloads.
export function seeded(seed) {
  let s = seed
  return () => (s = (s * 16807) % 2147483647) / 2147483647
}

export function smooth(t) {
  const c = Math.min(1, Math.max(0, t))
  return c * c * (3 - 2 * c)
}

export function buildMesh(W, H) {
  const rnd = seeded(7)
  const nodes = []
  const S = 112
  for (let y = 70; y < H + S; y += S) {
    for (let x = -20; x < W + S; x += S) nodes.push({ x: x + (rnd() - 0.5) * 70, y: y + (rnd() - 0.5) * 60 })
  }
  const edges = []
  const adj = nodes.map(() => [])
  nodes.forEach((a, i) => {
    nodes
      .map((b, j) => [j, Math.hypot(a.x - b.x, a.y - b.y)])
      .filter(([j, d]) => j > i && d < 165)
      .sort((p, q) => p[1] - q[1])
      .slice(0, 3)
      .forEach(([j]) => {
        const e = edges.push([i, j]) - 1
        adj[i].push(e)
        adj[j].push(e)
      })
  })
  const packets = Array.from({ length: 12 }, (_, n) => ({
    e: Math.floor(rnd() * edges.length),
    fwd: true,
    p: rnd(),
    v: 0.5 + rnd() * 0.5,
    c: ENVELOPE_COLORS[n % 4],
  }))
  return { nodes, edges, adj, packets }
}

function buildTopology(W, H) {
  const m = 76
  const L = m
  const R = W - m
  const N = [
    { x: L, y: 0.21 * H, t: 'router', name: 'Router0' },
    { x: L, y: 0.42 * H, t: 'switch', name: 'Switch0' },
    { x: L, y: 0.62 * H, t: 'server', name: 'Server0' },
    { x: L, y: 0.8 * H, t: 'pc', name: 'PC0' },
    { x: R, y: 0.21 * H, t: 'firewall', name: 'ASA0' },
    { x: R, y: 0.42 * H, t: 'router', name: 'Router1' },
    { x: R, y: 0.62 * H, t: 'switch', name: 'Switch1' },
    { x: R, y: 0.78 * H, t: 'server', name: 'Server1' },
  ]
  const top = 0.095 * H
  const raw = [
    [0, 1],
    [1, 2],
    // The PC hangs off the switch along the outer edge, so its link never
    // runs through the server.
    [1, 3, [[L - 46, 0.42 * H], [L - 46, 0.8 * H]]],
    [4, 5],
    [5, 6],
    [6, 7],
    // The two sites meet across the top of the page.
    [0, 4, [[L, top], [R, top]]],
  ]
  const links = raw.map(([i, j, via]) => {
    const pts = [[N[i].x, N[i].y], ...(via || []), [N[j].x, N[j].y]]
    const seg = []
    let len = 0
    for (let s = 1; s < pts.length; s++) {
      const d = Math.hypot(pts[s][0] - pts[s - 1][0], pts[s][1] - pts[s - 1][1])
      seg.push(d)
      len += d
    }
    return { i, j, pts, seg, len }
  })
  const adj = N.map((_, n) => links.map((l, e) => (l.i === n || l.j === n ? e : -1)).filter((e) => e >= 0))
  const rnd = seeded(5)
  const packets = Array.from({ length: 7 }, (_, n) => ({ e: n % links.length, fwd: rnd() < 0.5, d: rnd() * 200, c: ENVELOPE_COLORS[n % 4] }))
  return { N, links, adj, packets }
}

// Point at distance d along a link's polyline.
function along(l, d) {
  for (let s = 0; s < l.seg.length; s++) {
    if (d <= l.seg[s] || s === l.seg.length - 1) {
      const t = Math.min(1, d / l.seg[s])
      const [x0, y0] = l.pts[s]
      const [x1, y1] = l.pts[s + 1]
      return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]
    }
    d -= l.seg[s]
  }
  return l.pts[l.pts.length - 1]
}

export function envelope(ctx, x, y, w, h, fill, edge) {
  ctx.fillStyle = fill
  ctx.strokeStyle = edge
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.rect(x - w / 2, y - h / 2, w, h)
  ctx.fill()
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(x - w / 2, y - h / 2)
  ctx.lineTo(x, y + h * 0.12)
  ctx.lineTo(x + w / 2, y - h / 2)
  ctx.stroke()
}

function arrow(ctx, x0, y0, x1, y1) {
  const a = Math.atan2(y1 - y0, x1 - x0)
  ctx.beginPath()
  ctx.moveTo(x0, y0)
  ctx.lineTo(x1, y1)
  ctx.moveTo(x1 - 4 * Math.cos(a - 0.6), y1 - 4 * Math.sin(a - 0.6))
  ctx.lineTo(x1, y1)
  ctx.lineTo(x1 - 4 * Math.cos(a + 0.6), y1 - 4 * Math.sin(a + 0.6))
  ctx.stroke()
}

export function device(ctx, n, alpha, wire, showName, W) {
  const { x, y, t } = n
  const fill = t === 'server' || t === 'pc' ? 'rgb(112,132,156)' : t === 'firewall' ? 'rgb(178,74,60)' : 'rgb(33,111,186)'
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.lineWidth = 1.4
  ctx.strokeStyle = 'rgb(28,96,168)'
  ctx.fillStyle = fill
  if (t === 'router') {
    ctx.beginPath()
    ctx.ellipse(x, y, 19, 13, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    ctx.strokeStyle = '#fff'
    arrow(ctx, x - 12, y - 6, x - 3, y - 1)
    arrow(ctx, x + 12, y + 6, x + 3, y + 1)
    arrow(ctx, x + 3, y - 2, x + 12, y - 7)
    arrow(ctx, x - 3, y + 2, x - 12, y + 7)
  } else if (t === 'switch') {
    ctx.beginPath()
    ctx.roundRect(x - 20, y - 11, 40, 22, 3)
    ctx.fill()
    ctx.stroke()
    ctx.strokeStyle = '#fff'
    arrow(ctx, x - 12, y - 4, x + 12, y - 4)
    arrow(ctx, x + 12, y + 4, x - 12, y + 4)
  } else if (t === 'server') {
    ctx.beginPath()
    ctx.roundRect(x - 11, y - 16, 22, 32, 2)
    ctx.fill()
    ctx.stroke()
    ctx.strokeStyle = '#fff'
    ctx.beginPath()
    for (const k of [-8, -1, 6]) {
      ctx.moveTo(x - 6, y + k)
      ctx.lineTo(x + 6, y + k)
    }
    ctx.stroke()
  } else if (t === 'pc') {
    ctx.beginPath()
    ctx.roundRect(x - 15, y - 13, 30, 20, 2)
    ctx.fill()
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(x - 8, y + 13)
    ctx.lineTo(x + 8, y + 13)
    ctx.moveTo(x, y + 7)
    ctx.lineTo(x, y + 13)
    ctx.stroke()
  } else if (t === 'firewall') {
    ctx.beginPath()
    ctx.rect(x - 18, y - 12, 36, 24)
    ctx.fill()
    ctx.stroke()
    ctx.strokeStyle = '#fff'
    ctx.beginPath()
    for (const k of [-4, 4]) {
      ctx.moveTo(x - 18, y + k)
      ctx.lineTo(x + 18, y + k)
    }
    for (const [k, r] of [[-6, -12], [6, -12], [0, -4], [-12, -4], [12, -4], [-6, 4], [6, 4]]) {
      ctx.moveTo(x + k, y + r)
      ctx.lineTo(x + k, y + r + 8)
    }
    ctx.stroke()
  }
  // Names stay hidden until the pointer is on the device.
  if (showName) {
    const side = x < W / 2 ? 1 : -1
    ctx.globalAlpha = 1
    ctx.fillStyle = `rgba(${wire},.85)`
    ctx.font = '10px "Chivo Mono", monospace'
    ctx.textAlign = side > 0 ? 'left' : 'right'
    ctx.fillText(n.name, x + side * 27, y + 4)
  }
  ctx.restore()
}

export default function HeroNetwork({ hostRef }) {
  const layerRef = useRef(null)
  const canvasRef = useRef(null)

  useEffect(() => {
    const host = hostRef.current
    const layer = layerRef.current
    const cv = canvasRef.current
    if (!host || !layer || !cv) return undefined
    const ctx = cv.getContext('2d')
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let W = 0
    let H = 0
    let avoid = []
    let mesh = null
    let topo = null
    let hover = -1
    let colors = { net: '62,92,137', wire: '31,46,68' }
    let raf = 0
    let visible = true

    const readColors = () => {
      const cs = getComputedStyle(host)
      colors = {
        net: cs.getPropertyValue('--hero-net').trim() || colors.net,
        wire: cs.getPropertyValue('--hero-wire').trim() || colors.wire,
      }
    }

    // The text's own extents, not its block boxes, so a centred line only
    // clears the space its words actually take.
    const measure = () => {
      const o = host.getBoundingClientRect()
      const range = document.createRange()
      avoid = [...host.querySelectorAll('[data-net-avoid]')]
        .map((el) => {
          range.selectNodeContents(el)
          const r = range.getBoundingClientRect()
          return [r.left - o.left - TEXT_PAD, r.top - o.top - TEXT_PAD, r.right - o.left + TEXT_PAD, r.bottom - o.top + TEXT_PAD]
        })
        .filter((r) => r[2] - r[0] > 2 * TEXT_PAD)
    }

    const textDist = (x, y) => {
      let d = Infinity
      for (const [a, b, c, e] of avoid) {
        d = Math.min(d, Math.hypot(Math.max(a - x, 0, x - c), Math.max(b - y, 0, y - e)))
      }
      return d
    }

    // The mesh also keeps clear of each device and the spot its name appears in.
    const deviceDist = (x, y) => {
      if (!topo) return Infinity
      let d = Infinity
      for (const n of topo.N) {
        const side = n.x < W / 2 ? 1 : -1
        const a = Math.min(n.x - 26, n.x + side * 84)
        const c = Math.max(n.x + 26, n.x + side * 84)
        d = Math.min(d, Math.hypot(Math.max(a - x, 0, x - c), Math.max(n.y - 22 - y, 0, y - n.y - 22)))
      }
      return d
    }

    const meshFade = (x, y) => smooth(textDist(x, y) / MESH_CLEAR) * smooth(deviceDist(x, y) / 34)
    const linkFade = (x, y) => smooth(textDist(x, y) / LINK_CLEAR)

    const build = () => {
      W = host.clientWidth
      H = host.clientHeight
      const dpr = window.devicePixelRatio || 1
      cv.width = W * dpr
      cv.height = H * dpr
      cv.style.width = `${W}px`
      cv.style.height = `${H}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      mesh = buildMesh(W, H)
      topo = W >= TOPOLOGY_MIN_WIDTH ? buildTopology(W, H) : null
      readColors()
      measure()
    }

    const drawMesh = () => {
      const { nodes, edges, adj, packets } = mesh
      ctx.lineWidth = 1
      for (const [i, j] of edges) {
        const a = nodes[i]
        const b = nodes[j]
        // Short pieces, so each piece can fade on its own near the text.
        for (let s = 0; s < 6; s++) {
          const x0 = a.x + ((b.x - a.x) * s) / 6
          const y0 = a.y + ((b.y - a.y) * s) / 6
          const x1 = a.x + ((b.x - a.x) * (s + 1)) / 6
          const y1 = a.y + ((b.y - a.y) * (s + 1)) / 6
          const f = meshFade((x0 + x1) / 2, (y0 + y1) / 2)
          if (f < 0.02) continue
          ctx.strokeStyle = `rgba(${colors.net},${0.13 * f})`
          ctx.beginPath()
          ctx.moveTo(x0, y0)
          ctx.lineTo(x1, y1)
          ctx.stroke()
        }
      }
      for (const n of nodes) {
        const f = meshFade(n.x, n.y)
        if (f < 0.02) continue
        ctx.fillStyle = `rgba(${colors.net},${0.3 * f})`
        ctx.beginPath()
        ctx.arc(n.x, n.y, 2.2, 0, Math.PI * 2)
        ctx.fill()
      }
      for (const k of packets) {
        if (!still) {
          k.p += k.v * 0.005
          if (k.p >= 1) {
            const [i, j] = edges[k.e]
            const at = k.fwd ? j : i
            const next = adj[at].filter((e) => e !== k.e)
            k.e = next.length ? next[Math.floor(Math.random() * next.length)] : k.e
            k.fwd = edges[k.e][0] === at
            k.p = 0
          }
        }
        const [i, j] = edges[k.e]
        const a = nodes[k.fwd ? i : j]
        const b = nodes[k.fwd ? j : i]
        const x = a.x + (b.x - a.x) * k.p
        const y = a.y + (b.y - a.y) * k.p
        const f = meshFade(x, y)
        if (f < 0.02) continue
        ctx.globalAlpha = f
        envelope(ctx, x, y, 10, 7, k.c, `rgba(${colors.wire},.6)`)
        ctx.globalAlpha = 1
      }
    }

    const drawTopology = () => {
      const { N, links, adj, packets } = topo
      for (const l of links) {
        ctx.lineWidth = 1.5
        for (let d = 0; d < l.len; d += 14) {
          const [x0, y0] = along(l, d)
          const [x1, y1] = along(l, Math.min(l.len, d + 14))
          const f = linkFade((x0 + x1) / 2, (y0 + y1) / 2)
          if (f < 0.02) continue
          ctx.strokeStyle = `rgba(${colors.wire},${0.55 * f})`
          ctx.beginPath()
          ctx.moveTo(x0, y0)
          ctx.lineTo(x1, y1)
          ctx.stroke()
        }
        // Link lights at both ends, as in Packet Tracer.
        for (const d of [30, l.len - 30]) {
          const [x, y] = along(l, d)
          ctx.globalAlpha = linkFade(x, y)
          ctx.fillStyle = LINK_LIGHT
          ctx.beginPath()
          ctx.arc(x, y, 3.2, 0, Math.PI * 2)
          ctx.fill()
          ctx.globalAlpha = 1
        }
      }
      for (const k of packets) {
        const l = links[k.e]
        if (!still) {
          k.d += 1.25
          if (k.d >= l.len) {
            const at = k.fwd ? l.j : l.i
            const next = adj[at].filter((e) => e !== k.e)
            k.e = next.length ? next[Math.floor(Math.random() * next.length)] : k.e
            k.fwd = links[k.e].i === at
            k.d = 0
          }
        }
        const cur = links[k.e]
        const [x, y] = along(cur, k.fwd ? k.d : cur.len - k.d)
        const f = linkFade(x, y)
        if (f < 0.02) continue
        ctx.globalAlpha = f
        envelope(ctx, x, y, 14, 10, k.c, `rgba(${colors.wire},.7)`)
        ctx.globalAlpha = 1
      }
      N.forEach((n, i) => device(ctx, n, 0.35 + 0.65 * smooth(textDist(n.x, n.y) / 60), colors.wire, i === hover, W))
    }

    const draw = () => {
      ctx.clearRect(0, 0, W, H)
      drawMesh()
      if (topo) drawTopology()
    }

    const loop = () => {
      draw()
      raf = visible ? requestAnimationFrame(loop) : 0
    }

    const start = () => {
      if (still) {
        draw()
        return
      }
      if (!raf) raf = requestAnimationFrame(loop)
    }

    build()
    start()
    // Re-measure once the fonts and the hero's entrance have settled.
    document.fonts?.ready.then(() => {
      measure()
      if (still) draw()
    })
    const settle = setTimeout(() => {
      measure()
      if (still) draw()
    }, 6000)

    const ro = new ResizeObserver(() => {
      build()
      if (still) draw()
    })
    ro.observe(host)

    // Paused while the hero is off screen.
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) start()
    })
    io.observe(host)

    // Colors follow the theme toggle and the system setting.
    const mo = new MutationObserver(() => {
      readColors()
      if (still) draw()
    })
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })

    const onMove = (e) => {
      const o = host.getBoundingClientRect()
      const x = e.clientX - o.left
      const y = e.clientY - o.top
      layer.classList.toggle('is-awake', x < W * 0.2 || x > W * 0.8)
      hover = topo ? topo.N.findIndex((n) => Math.hypot(n.x - x, n.y - y) < 34) : -1
      if (still) draw()
    }
    const onLeave = () => {
      layer.classList.remove('is-awake')
      hover = -1
      if (still) draw()
    }
    host.addEventListener('pointermove', onMove)
    host.addEventListener('pointerleave', onLeave)

    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(settle)
      ro.disconnect()
      io.disconnect()
      mo.disconnect()
      host.removeEventListener('pointermove', onMove)
      host.removeEventListener('pointerleave', onLeave)
    }
  }, [hostRef])

  return (
    <div ref={layerRef} className="hero__net" aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  )
}
