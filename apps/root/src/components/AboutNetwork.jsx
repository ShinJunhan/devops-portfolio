import { useEffect, useRef } from 'react'
import { buildMesh, device, envelope, smooth, seeded, ENVELOPE_COLORS, LINK_LIGHT } from './HeroNetwork.jsx'

// About Me background. It continues the hero's network: the mesh is built from
// the hero's own recipe over hero + About as one sheet, so its lines run across
// the seam unbroken, then fade out going down while the honeycomb's lattice
// fades in around the comb. When there is room at the sides, the hero's device
// columns carry on down both margins to the bottom of the section. Nothing is
// drawn under the tiles, the heading tile, or the card (elements marked
// data-net-avoid). Rests dim, wakes in the outer fifth, like the hero.

const TOPOLOGY_MIN_WIDTH = 1100
const SIDE_CLEAR = 130 // the device columns need this much room at each edge
const MESH_CLEAR = 120

export default function AboutNetwork({ hostRef, watch }) {
  const layerRef = useRef(null)
  const canvasRef = useRef(null)
  const remeasure = useRef(() => {})

  useEffect(() => {
    const host = hostRef.current
    const layer = layerRef.current
    const cv = canvasRef.current
    if (!host || !layer || !cv) return undefined
    const ctx = cv.getContext('2d')
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const hero = document.querySelector('.hero')

    let W = 0
    let Ha = 0
    let Hh = 0
    let top = 0
    let mesh = null
    let packets = []
    let avoid = []
    let lat = null
    let topo = null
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

    // Tiles count as circles; the card and anything else marked as boxes.
    const measure = () => {
      const a = host.getBoundingClientRect()
      const cells = [...host.querySelectorAll('.about-cell')].map((c) => {
        const r = c.getBoundingClientRect()
        return { el: c, x: r.left + r.width / 2 - a.left, y: r.top + r.height / 2 - a.top, r: r.height / 2 }
      })
      avoid = cells.map((c) => ({ c: [c.x, c.y], R: c.r + 6 }))
      host.querySelectorAll('[data-net-avoid]').forEach((e) => {
        const r = e.getBoundingClientRect()
        if (r.width) avoid.push({ box: [r.left - a.left - 30, r.top - a.top - 30, r.right - a.left + 30, r.bottom - a.top + 30] })
      })
      // The lattice is read from the tiles themselves: origin at the badge, one step to LinkedIn, one row to Email.
      const find = (q, r) => cells.find((c) => c.el.dataset.q === String(q) && c.el.dataset.r === String(r))
      const o = find(0, 0)
      const right = find(1, 0)
      const down = find(0, 1)
      const tiles = cells.filter((c) => !c.el.classList.contains('about-cell--title'))
      const title = cells.find((c) => c.el.classList.contains('about-cell--title'))
      if (o && right && down && tiles.length) {
        const l = Math.min(...tiles.map((c) => c.x - c.r)), rr = Math.max(...tiles.map((c) => c.x + c.r))
        const t = Math.min(...tiles.map((c) => c.y - c.r)), b = Math.max(...tiles.map((c) => c.y + c.r))
        lat = { o: [o.x, o.y], w: right.x - o.x, dy: down.y - o.y, R: o.r - 1.5, cx: (l + rr) / 2, cy: (t + b) / 2, title }
      } else lat = null
      // Only bring the device columns in when the content clears them.
      const all = cells.map((c) => [c.x - c.r, c.x + c.r])
      const card = host.querySelector('.about-card')?.getBoundingClientRect()
      if (card) all.push([card.left - a.left, card.right - a.left])
      const minX = Math.min(...all.map((v) => v[0])), maxX = Math.max(...all.map((v) => v[1]))
      return W >= TOPOLOGY_MIN_WIDTH && minX > SIDE_CLEAR && maxX < W - SIDE_CLEAR
    }
    const clear = (x, y) => {
      let d = Infinity
      for (const z of avoid) {
        if (z.c) d = Math.min(d, Math.max(0, Math.hypot(x - z.c[0], y - z.c[1]) - z.R))
        else {
          const [l, t, r, b] = z.box
          d = Math.min(d, Math.hypot(Math.max(l - x, 0, x - r), Math.max(t - y, 0, y - b)))
        }
      }
      return d
    }

    const build = () => {
      W = host.clientWidth
      Ha = host.clientHeight
      Hh = hero ? hero.offsetHeight : 0
      readColors()
      const roomy = measure()
      // With the device columns on, the layer reaches up into the hero's margins so the cables visibly come down from its last devices.
      top = roomy && Hh ? Math.round(0.24 * Hh) : 0
      layer.style.top = `${-top}px`
      layer.style.height = `${Ha + top}px`
      const dpr = window.devicePixelRatio || 1
      cv.width = W * dpr
      cv.height = (Ha + top) * dpr
      cv.style.width = `${W}px`
      cv.style.height = `${Ha + top}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      mesh = buildMesh(W, Hh + Ha)
      const rnd = seeded(11)
      const near = mesh.edges.map((e, i) => [e, i]).filter(([[i]]) => mesh.nodes[i].y > Hh + 40)
      packets = near.length
        ? Array.from({ length: 8 }, (_, n) => ({ e: near[Math.floor(rnd() * near.length)][1], fwd: true, p: rnd(), v: 0.5 + rnd() * 0.5, c: ENVELOPE_COLORS[n % 4] }))
        : []
      if (roomy) {
        const L = 76
        const R = W - 76
        const left = [[0.26, 'switch'], [0.56, 'pc'], [0.86, 'server']]
        const right = [[0.24, 'router'], [0.54, 'server'], [0.84, 'switch']]
        const N = [...left.map(([f, t]) => ({ x: L, y: top + f * Ha, t })), ...right.map(([f, t]) => ({ x: R, y: top + f * Ha, t }))]
        const chain = (x, startY, ys) => ys.map((y, k) => [[x, k ? ys[k - 1] : startY], [x, y]])
        const ly = left.map(([f]) => top + f * Ha)
        const ry = right.map(([f]) => top + f * Ha)
        // From the hero's PC0 and Server1, through these devices, on to the section's bottom edge.
        const links = [...chain(L, top - 0.2 * Hh + 16, ly), ...chain(R, top - 0.22 * Hh + 19, ry), [[L, ly[ly.length - 1]], [L, top + Ha]], [[R, ry[ry.length - 1]], [R, top + Ha]]]
        topo = { N, links, pk: links.map((_, i) => ({ l: i, d: rnd() })) }
      } else topo = null
    }

    const drawMesh = (fadeY) => {
      const { nodes, edges, adj } = mesh
      ctx.lineWidth = 1
      for (const [i, j] of edges) {
        const a = nodes[i]
        const b = nodes[j]
        if (Math.max(a.y, b.y) < Hh) continue
        for (let s = 0; s < 6; s++) {
          const x0 = a.x + ((b.x - a.x) * s) / 6
          const y0 = a.y + ((b.y - a.y) * s) / 6 - Hh
          const x1 = a.x + ((b.x - a.x) * (s + 1)) / 6
          const y1 = a.y + ((b.y - a.y) * (s + 1)) / 6 - Hh
          if (Math.max(y0, y1) < 0) continue
          const f = smooth(clear((x0 + x1) / 2, (y0 + y1) / 2) / MESH_CLEAR) * fadeY((y0 + y1) / 2)
          if (f < 0.02) continue
          ctx.strokeStyle = `rgba(${colors.net},${0.13 * f})`
          ctx.beginPath()
          ctx.moveTo(x0, Math.max(0, y0) + top)
          ctx.lineTo(x1, y1 + top)
          ctx.stroke()
        }
      }
      for (const n of nodes) {
        const y = n.y - Hh
        if (y < 0) continue
        const f = smooth(clear(n.x, y) / MESH_CLEAR) * fadeY(y)
        if (f < 0.02) continue
        ctx.fillStyle = `rgba(${colors.net},${0.3 * f})`
        ctx.beginPath()
        ctx.arc(n.x, y + top, 2.2, 0, Math.PI * 2)
        ctx.fill()
      }
      for (const k of packets) {
        if (!still) {
          k.p += k.v * 0.005
          if (k.p >= 1) {
            const [i, j] = edges[k.e]
            const at = k.fwd ? j : i
            const next = adj[at].filter((e) => e !== k.e && Math.max(nodes[edges[e][0]].y, nodes[edges[e][1]].y) > Hh)
            k.e = next.length ? next[Math.floor(Math.random() * next.length)] : k.e
            k.fwd = edges[k.e][0] === at
            k.p = 0
          }
        }
        const [i, j] = edges[k.e]
        const a = nodes[k.fwd ? i : j]
        const b = nodes[k.fwd ? j : i]
        const x = a.x + (b.x - a.x) * k.p
        const y = a.y + (b.y - a.y) * k.p - Hh
        if (y < 0) continue
        const f = smooth(clear(x, y) / MESH_CLEAR) * fadeY(y)
        if (f < 0.02) continue
        ctx.globalAlpha = f
        envelope(ctx, x, y + top, 10, 7, k.c, `rgba(${colors.wire},.6)`)
        ctx.globalAlpha = 1
      }
    }

    // The comb's own lattice, faint, strongest next to the comb, never touching a tile or the heading tile.
    const drawLattice = (fadeY) => {
      if (!lat) return
      const { o, w, dy, R, cx, cy, title } = lat
      ctx.lineWidth = 1
      for (let r = -8; r <= 8; r++) {
        for (let q = -14; q <= 14; q++) {
          const x = o[0] + w * (q + r / 2)
          const y = o[1] + dy * r
          if (x < -R || x > W + R || y < -R || y > Ha + R) continue
          if (avoid.some((z) => z.c && Math.hypot(z.c[0] - x, z.c[1] - y) < 12)) continue
          if (title && Math.hypot(title.x - x, title.y - y) < title.r + R + 4) continue
          const f = fadeY(y) * (1 - smooth((Math.hypot(x - cx, y - cy) - 260) / 520)) * smooth(clear(x, y) / 60 + 0.25)
          if (f < 0.02) continue
          ctx.strokeStyle = `rgba(${colors.net},${0.32 * f})`
          ctx.beginPath()
          for (let n = 0; n < 6; n++) {
            const t = (Math.PI / 180) * (60 * n - 90)
            ctx[n ? 'lineTo' : 'moveTo'](x + R * Math.cos(t), y + R * Math.sin(t) + top)
          }
          ctx.closePath()
          ctx.stroke()
        }
      }
    }

    const drawTopo = () => {
      ctx.lineWidth = 1.5
      for (const [[x0, y0], [x1, y1]] of topo.links) {
        ctx.strokeStyle = `rgba(${colors.wire},.55)`
        ctx.beginPath()
        ctx.moveTo(x0, y0)
        ctx.lineTo(x1, y1)
        ctx.stroke()
        ctx.fillStyle = LINK_LIGHT
        for (const t of [0.12, 0.88]) {
          ctx.beginPath()
          ctx.arc(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + (t < 0.5 ? 14 : -16), 3.2, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      for (const k of topo.pk) {
        if (!still) {
          k.d += 0.004
          if (k.d > 1) k.d = 0
        }
        const [[x0, y0], [, y1]] = topo.links[k.l]
        envelope(ctx, x0, y0 + (y1 - y0) * k.d, 14, 10, ENVELOPE_COLORS[k.l % 4], `rgba(${colors.wire},.7)`)
      }
      topo.N.forEach((n) => device(ctx, n, 1, colors.wire, false, W))
    }

    const draw = () => {
      ctx.clearRect(0, 0, W, Ha + top)
      drawMesh((y) => 1 - smooth((y - 40) / (Ha * 0.45)))
      drawLattice((y) => smooth((y - 30) / (Ha * 0.35)))
      if (topo) drawTopo()
    }
    const loop = () => {
      draw()
      raf = visible && !still ? requestAnimationFrame(loop) : 0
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
    // A full rebuild when the size changes; otherwise only the clear zones move (the packets keep running).
    const rebuild = () => {
      build()
      if (still) draw()
    }
    remeasure.current = () => {
      const roomy = measure()
      if (roomy !== !!topo) build()
      if (still) draw()
    }
    // The tiles fly in on entry; re-measure once they have settled.
    const settle = setTimeout(() => remeasure.current(), 2800)
    document.fonts?.ready.then(() => remeasure.current())

    const ro = new ResizeObserver(rebuild)
    ro.observe(host)
    const card = host.querySelector('.about__card-col')
    const roCard = new ResizeObserver(() => remeasure.current())
    if (card) roCard.observe(card)

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) start()
    })
    io.observe(host)

    const mo = new MutationObserver(rebuild)
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })

    const onMove = (e) => {
      const o = host.getBoundingClientRect()
      const x = e.clientX - o.left
      layer.classList.toggle('is-awake', x < W * 0.2 || x > W * 0.8)
    }
    const onLeave = () => layer.classList.remove('is-awake')
    host.addEventListener('pointermove', onMove)
    host.addEventListener('pointerleave', onLeave)

    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(settle)
      ro.disconnect()
      roCard.disconnect()
      io.disconnect()
      mo.disconnect()
      host.removeEventListener('pointermove', onMove)
      host.removeEventListener('pointerleave', onLeave)
    }
  }, [hostRef])

  // A different card changes the area the network keeps clear of.
  useEffect(() => {
    const id = requestAnimationFrame(() => remeasure.current())
    return () => cancelAnimationFrame(id)
  }, [watch])

  return (
    <div ref={layerRef} className="about__net" aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  )
}
