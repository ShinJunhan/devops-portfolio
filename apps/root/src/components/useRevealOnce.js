import { useEffect, useState } from 'react'

const still = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

// 'wait' until the element first scrolls into view, then 'in' for good. Put
// it on the element as data-reveal and let CSS hold the content back while
// it waits and play the entrance once it is in. With reduced motion it
// starts 'in', so nothing is ever hidden.
export default function useRevealOnce(ref, { threshold = 0.15, rootMargin = '0px 0px -8% 0px' } = {}) {
  const [state, setState] = useState(() => (still() ? 'in' : 'wait'))

  useEffect(() => {
    if (state === 'in') return undefined
    const el = ref.current
    if (!el) return undefined
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setState('in')
          io.disconnect()
        }
      },
      { threshold, rootMargin },
    )
    io.observe(el)
    return () => io.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return state
}
