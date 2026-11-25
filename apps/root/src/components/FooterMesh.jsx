import { useEffect, useRef } from 'react'
import { buildMesh } from './HeroNetwork.jsx'

// The hero's faint network mesh, brought back behind the footer so the page
// ends where it began. It is drawn still, without the hero's travelling
// envelopes, so the foot of the page stays quiet. It rests dim and wakes to full strength while the
// pointer is over the footer. The layer lives in the band, not the footer:
// it spans the band's own width (no 100vw, which in Safari includes the
// scrollbar and overflowed the page) and stops exactly at the band's foot,
// so it never changes how far the page can scroll. The contact card covers
// it where the text is.
const RISE = 72 // how far above the footer the mesh starts

export default function FooterMesh({ bandRef }) {
  const layerRef = useRef(null)
  const canvasRef = useRef(null)

  useEffect(() => {
    const host = bandRef.current
    const layer = layerRef.current
    const cv = canvasRef.current
    const foot = host?.querySelector('.site-foot')
    if (!host || !layer || !cv || !foot) return undefined
    const ctx = cv.getContext('2d')
    let W = 0
    let H = 0
    let mesh = null
    let colors = { net: '62,92,137' }

    const build = () => {
      // Starts a little above the footer and runs to the band's foot.
      // Layout offsets, not screen boxes, so the footer's slide-in transform
      // never moves the mesh.
      let y = 0
      for (let el = foot; el && el !== host; el = el.offsetParent) y += el.offsetTop
      const top = Math.max(0, y - RISE)
      layer.style.top = `${Math.round(top)}px`
      W = layer.clientWidth
      H = layer.clientHeight
      const dpr = window.devicePixelRatio || 1
      cv.width = Math.round(W * dpr)
      cv.height = Math.round(H * dpr)
      cv.style.width = `${W}px`
      cv.style.height = `${H}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      mesh = buildMesh(W, H)
      const cs = getComputedStyle(document.querySelector('.hero') || host)
      colors = { net: cs.getPropertyValue('--hero-net').trim() || colors.net }
    }

    // The mesh thins out toward the top edge, so it rises out of the band
    // instead of starting at a line.
    const fade = (y) => Math.min(1, Math.max(0, y / 90))

    const draw = () => {
      ctx.clearRect(0, 0, W, H)
      const { nodes, edges } = mesh
      ctx.lineWidth = 1
      for (const [i, j] of edges) {
        const a = nodes[i]
        const b = nodes[j]
        const f = fade((a.y + b.y) / 2)
        if (f < 0.02) continue
        ctx.strokeStyle = `rgba(${colors.net},${0.13 * f})`
        ctx.beginPath()
        ctx.moveTo(a.x, a.y)
        ctx.lineTo(b.x, b.y)
        ctx.stroke()
      }
      for (const n of nodes) {
        const f = fade(n.y)
        if (f < 0.02) continue
        ctx.fillStyle = `rgba(${colors.net},${0.3 * f})`
        ctx.beginPath()
        ctx.arc(n.x, n.y, 2.2, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    build()
    draw()
    const ro = new ResizeObserver(() => {
      build()
      draw()
    })
    ro.observe(host)
    const mo = new MutationObserver(() => {
      build()
      draw()
    })
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })

    const wake = () => layer.classList.add('is-awake')
    const rest = () => layer.classList.remove('is-awake')
    foot.addEventListener('pointerenter', wake)
    foot.addEventListener('pointerleave', rest)

    return () => {
      ro.disconnect()
      mo.disconnect()
      foot.removeEventListener('pointerenter', wake)
      foot.removeEventListener('pointerleave', rest)
    }
  }, [bandRef])

  return (
    <div ref={layerRef} className="site-foot__net" aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  )
}
