import { useEffect, useRef } from 'react'
import { device, envelope, ENVELOPE_COLORS, LINK_LIGHT } from './HeroNetwork.jsx'

// Projects background. The device columns carry on down both margins from
// About, now as a hybrid path: the left column starts on-prem and reaches AWS
// over a site-to-site tunnel, the right column mirrors it. Rests dim and wakes
// as a whole in the outer fifth, like the hero and About. The device under the
// pointer names itself, one at a time, in a rotated label beside it.

const TOPOLOGY_MIN_WIDTH = 1100
const SIDE_CLEAR = 120 // the columns need this much room at each edge
const SPARE = 360 // canvas height kept below the section's foot
// Each column is drawn on its own strip this wide, pinned to its edge, so
// the canvases hold only the margins instead of the whole section.
const STRIP = 160
const BLUE = 'rgb(33,111,186)'
const BLUE_EDGE = 'rgb(28,96,168)'

// Top to bottom, as fractions of the section's height.
const COLUMNS = [
  [
    { t: 'router', y: 0.08, name: 'ON-PREM ROUTER' },
    { t: 'firewall', y: 0.19, name: 'EDGE FIREWALL' },
    { t: 'tunnel', name: 'SITE-TO-SITE TUNNEL' },
    { t: 'cloud', y: 0.5, name: 'AWS CLOUD' },
    { t: 'firewall', y: 0.63, name: 'SECURITY GROUP' },
    { t: 'switch', y: 0.75, name: 'PRIVATE SUBNET' },
    { t: 'server', y: 0.87, name: 'EKS NODE' },
  ],
  [
    { t: 'cloud', y: 0.1, name: 'AWS CLOUD' },
    { t: 'tunnel', name: 'SITE-TO-SITE TUNNEL' },
    { t: 'firewall', y: 0.41, name: 'EDGE FIREWALL' },
    { t: 'router', y: 0.52, name: 'ON-PREM ROUTER' },
    { t: 'switch', y: 0.65, name: 'CORE SWITCH' },
    { t: 'server', y: 0.77, name: 'VMWARE HOST' },
    { t: 'pc', y: 0.89, name: 'ADMIN PC' },
  ],
]
// Half of each icon's height, so cables stop at the icon's edge.
const HALF = { router: 14, firewall: 13, switch: 12, server: 17, pc: 14, cloud: 21 }

function cloud(ctx, x, y) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(0.72, 0.72)
  ctx.lineWidth = 1.5
  ctx.strokeStyle = BLUE_EDGE
  ctx.fillStyle = BLUE
  ctx.beginPath()
  ctx.moveTo(-34, 14)
  ctx.bezierCurveTo(-52, 14, -52, -10, -32, -10)
  ctx.bezierCurveTo(-30, -28, -6, -30, 2, -18)
  ctx.bezierCurveTo(12, -30, 36, -24, 34, -6)
  ctx.bezierCurveTo(52, -6, 52, 14, 34, 14)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = '#fff'
  ctx.font = '700 12px "Chivo Mono", monospace'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('AWS', 0, 3)
  ctx.restore()
}

function padlock(ctx, x, y) {
  ctx.save()
  ctx.fillStyle = BLUE
  ctx.strokeStyle = BLUE_EDGE
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.roundRect(x - 9, y - 6, 18, 14, 2)
  ctx.fill()
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(x, y - 6, 5.5, Math.PI, 0)
  ctx.stroke()
  ctx.restore()
}

export default function ProjectsNetwork({ hostRef }) {
  const layerRef = useRef(null)
  const leftRef = useRef(null)
  const rightRef = useRef(null)

  useEffect(() => {
    const host = hostRef.current
    const layer = layerRef.current
    const strips = [leftRef.current, rightRef.current]
    if (!host || !layer || strips.some((c) => !c)) return undefined
    const ctxs = strips.map((c) => c.getContext('2d'))
    // The context being drawn into; each frame draws once per strip.
    let ctx = ctxs[0]
    let dpr = 1
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let W = 0
    let H = 0
    let allocH = 0
    let on = false
    let items = []
    let links = []
    let packets = []
    let colors = { wire: '31,46,68' }
    let raf = 0
    let visible = true
    let pointer = null
    let shown = null
    let alpha = 0

    const roomy = () => {
      const region = host.querySelector('.pj-region')
      if (!region || W < TOPOLOGY_MIN_WIDTH) return false
      const a = host.getBoundingClientRect()
      const r = region.getBoundingClientRect()
      return r.left - a.left >= SIDE_CLEAR && a.right - r.right >= SIDE_CLEAR
    }

    // `full` lays the columns out again. Without it (a card's drawer opening
    // grows the section), the devices stay where they are and only the
    // bottom cables stretch to the new edge, so nothing jumps.
    //
    // The canvas is kept SPARE px taller than the section, and the bottom
    // cables are drawn on to its foot, so while the section grows the cables
    // are already there below the old edge: nothing is cleared, reallocated,
    // or popped in. It is only resized when the section outgrows the spare.
    const build = (full = true) => {
      const prevH = H
      W = host.clientWidth
      H = host.clientHeight
      colors = { wire: getComputedStyle(host).getPropertyValue('--hero-wire').trim() || colors.wire }
      dpr = window.devicePixelRatio || 1
      const fits = strips[0].height === Math.round(allocH * dpr) && H <= allocH && (!full || allocH - H <= SPARE * 2)
      if (!fits || strips[0].width !== Math.round(STRIP * dpr)) {
        allocH = H + SPARE
        for (const c of strips) {
          c.width = Math.round(STRIP * dpr)
          c.height = Math.round(allocH * dpr)
          c.style.width = `${STRIP}px`
          c.style.height = `${allocH}px`
        }
      }
      if (!full && on && items.length) {
        for (const l of links) if (l[2] === prevH) l[2] = H
        return
      }
      on = roomy()
      items = []
      links = []
      if (!on) return
      COLUMNS.forEach((col, k) => {
        const x = k === 0 ? 76 : W - 76
        const list = col.map((c) => ({ ...c, x, k, y: c.y != null ? c.y * H : null }))
        // The tunnel spans the gap between its two neighbours.
        list.forEach((c, i) => {
          if (c.t !== 'tunnel') return
          const a = list[i - 1]
          const b = list[i + 1]
          c.y0 = a.y + HALF[a.t] + 6
          c.y1 = b.y - HALF[b.t] - 6
          c.y = (c.y0 + c.y1) / 2
        })
        // Solid cables between neighbours, in from the top edge and on to the bottom.
        let prev = 0
        list.forEach((c) => {
          if (c.t === 'tunnel') {
            prev = null
            return
          }
          if (prev !== null) links.push([x, prev, c.y - HALF[c.t] - 4])
          prev = c.y + HALF[c.t] + 4
        })
        if (prev !== null && prev < H) links.push([x, prev, H])
        items.push(...list)
      })
      // Envelopes keep their place along their cable across a re-layout.
      packets = links.map((_, i) => ({ l: i, d: packets[i]?.d ?? (i * 0.37) % 1 }))
    }

    const drawLinks = (side) => {
      const mine = (x) => (x < W / 2) === (side === 0)
      ctx.lineWidth = 1.5
      for (const [x, y0, y1] of links) {
        if (!mine(x)) continue
        ctx.strokeStyle = `rgba(${colors.wire},.55)`
        ctx.beginPath()
        ctx.moveTo(x, y0)
        // A cable that leaves the section carries on to the canvas foot.
        ctx.lineTo(x, y1 === H ? allocH : y1)
        ctx.stroke()
        if (y1 - y0 > 60) {
          ctx.fillStyle = LINK_LIGHT
          for (const t of [0.12, 0.88]) {
            ctx.beginPath()
            ctx.arc(x, y0 + (y1 - y0) * t, 3.2, 0, Math.PI * 2)
            ctx.fill()
          }
        }
      }
      for (const k of packets) {
        const [x, y0, y1] = links[k.l]
        if (!mine(x)) continue
        envelope(ctx, x, y0 + (y1 - y0) * k.d, 14, 10, ENVELOPE_COLORS[k.l % 4], `rgba(${colors.wire},.7)`)
      }
    }

    const drawTunnel = (c, now) => {
      ctx.lineWidth = 1.5
      ctx.strokeStyle = `rgba(${colors.wire},.55)`
      ctx.setLineDash([7, 5])
      ctx.beginPath()
      ctx.moveTo(c.x, c.y0)
      ctx.lineTo(c.x, c.y1)
      ctx.stroke()
      ctx.setLineDash([])
      ctx.fillStyle = LINK_LIGHT
      for (const y of [c.y0 + 14, c.y1 - 14]) {
        ctx.beginPath()
        ctx.arc(c.x + 8, y, 3.2, 0, Math.PI * 2)
        ctx.fill()
      }
      padlock(ctx, c.x, c.y)
      const p = still ? 0.5 : (now / 7000 + c.k * 0.5) % 1
      envelope(ctx, c.x, c.y0 + (c.y1 - c.y0) * p, 14, 10, ENVELOPE_COLORS[(c.k + 1) % 4], `rgba(${colors.wire},.7)`)
    }

    // Distance from the pointer to an item when it is over it, otherwise Infinity.
    const reach = (c) => {
      if (!pointer) return Infinity
      const [px, py] = pointer
      if (c.t === 'tunnel') return Math.abs(px - c.x) < 18 && py > c.y0 && py < c.y1 ? Math.abs(px - c.x) : Infinity
      const d = Math.hypot(px - c.x, py - c.y)
      return d < (c.t === 'cloud' ? 40 : 30) ? d : Infinity
    }

    const stepName = () => {
      let best = null
      let bd = Infinity
      for (const c of items) {
        const d = reach(c)
        if (d < bd) {
          bd = d
          best = c
        }
      }
      if (best && best !== shown) alpha = 0
      if (best) shown = best
      alpha = still ? (best ? 1 : 0) : alpha + ((best ? 1 : 0) - alpha) * 0.18
      if (!shown || alpha < 0.02) {
        if (!best) shown = null
      }
    }

    const paintName = () => {
      if (!shown || alpha < 0.02) return
      const side = shown.k === 0 ? 1 : -1
      const x = shown.x + side * (shown.t === 'cloud' ? 38 : 30)
      ctx.save()
      ctx.globalAlpha = alpha
      ctx.translate(x, shown.y)
      ctx.rotate(-Math.PI / 2)
      ctx.fillStyle = `rgba(${colors.wire},.75)`
      ctx.font = '500 11px "Chivo Mono", monospace'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(shown.name, 0, 0)
      ctx.restore()
    }

    const draw = () => {
      const now = performance.now()
      // Motion advances once per frame, then each strip draws its side.
      if (on && !still) {
        for (const k of packets) {
          const [, y0, y1] = links[k.l]
          k.d += (260 / Math.max(260, y1 - y0)) * 0.004
          if (k.d > 1) k.d = 0
        }
      }
      if (on) stepName()
      strips.forEach((_, i) => {
        ctx = ctxs[i]
        const off = i === 0 ? 0 : W - STRIP
        ctx.setTransform(dpr, 0, 0, dpr, -off * dpr, 0)
        ctx.clearRect(off, 0, STRIP, allocH)
        if (!on) return
        drawLinks(i)
        for (const c of items) {
          if ((c.k === 0) !== (i === 0)) continue
          if (c.t === 'tunnel') drawTunnel(c, now)
          else if (c.t === 'cloud') cloud(ctx, c.x, c.y)
          else device(ctx, c, 1, colors.wire, false, W)
        }
        if (shown && (shown.k === 0) === (i === 0)) paintName()
      })
    }
    const loop = () => {
      draw()
      raf = visible && on ? requestAnimationFrame(loop) : 0
    }
    const start = () => {
      if (!raf) raf = requestAnimationFrame(loop)
    }

    build()
    start()
    const rebuild = () => {
      build()
      start()
    }
    // Size changes are settled before anything is rebuilt: anything that
    // animates the section's height would otherwise rebuild, clear, and
    // reallocate the canvases on every frame, which reads as the network
    // blinking out.
    let pend = 0
    const settle = () => {
      clearTimeout(pend)
      pend = setTimeout(() => {
        build()
        start()
      }, 160)
    }
    document.fonts?.ready.then(rebuild)
    const ro = new ResizeObserver(settle)
    ro.observe(host)
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) start()
    })
    io.observe(host)
    const mo = new MutationObserver(rebuild)
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })

    // The whole layer wakes while the pointer is out in a side margin, past
    // the project region, where the columns are; the name follows the
    // pointer. Waking on a fixed outer fifth instead flickered: the first
    // and last cards straddle that line, so crossing a card flipped the
    // layer on and off.
    const onMove = (e) => {
      const o = host.getBoundingClientRect()
      const x = e.clientX - o.left
      pointer = [x, e.clientY - o.top]
      const region = host.querySelector('.pj-region')?.getBoundingClientRect()
      // Right along each device column it is always awake, so pointing at
      // a device shows its name at full strength.
      const nearColumn = x < 76 + 48 || x > W - 76 - 48
      const awake = nearColumn || (region
        ? e.clientX < region.left || e.clientX > region.right
        : x < W * 0.2 || x > W * 0.8)
      layer.classList.toggle('is-awake', awake)
      if (still) draw()
    }
    const onLeave = () => {
      pointer = null
      layer.classList.remove('is-awake')
      if (still) draw()
    }
    host.addEventListener('pointermove', onMove)
    host.addEventListener('pointerleave', onLeave)

    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(pend)
      ro.disconnect()
      io.disconnect()
      mo.disconnect()
      host.removeEventListener('pointermove', onMove)
      host.removeEventListener('pointerleave', onLeave)
    }
  }, [hostRef])

  return (
    <div ref={layerRef} className="projects__net" aria-hidden="true">
      <canvas ref={leftRef} className="projects__strip projects__strip--left" />
      <canvas ref={rightRef} className="projects__strip projects__strip--right" />
    </div>
  )
}
