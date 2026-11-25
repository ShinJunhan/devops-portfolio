import { useRef } from 'react'
import Hero from './components/Hero.jsx'
import Timeline from './components/Timeline.jsx'
import CTAButtons from './components/CTAButtons.jsx'
import Footer from './components/Footer.jsx'
import TerminalPopup from './components/TerminalPopup.jsx'
import Reveal from './components/Reveal.jsx'
import NavBar from './components/NavBar.jsx'
import FooterMesh from './components/FooterMesh.jsx'

export default function App() {
  const ctaRef = useRef(null)
  return (
    <>
      <NavBar />
      <Hero />
      {/* id is where the hero's "About me" cue scrolls to when no About
          section is found. */}
      <main id="main-content">
        {/* Mounted with the page, so it can be scrolled straight away; each
            section plays its own entrance as it scrolls into view. */}
        <Timeline />
        {/* Timeline's last band is the alt tone, so this one alternates
            off it to keep the banding rhythm unbroken. */}
        <section ref={ctaRef} className="band cta-band" style={{ background: 'var(--bg)' }}>
          {/* Behind the footer, in the band itself so it spans the band's
              real width and ends exactly at the foot of the page. */}
          <FooterMesh bandRef={ctaRef} />
          <div className="container">
            <Reveal delay={0.1}><CTAButtons /></Reveal>
            <Reveal delay={0.1}><Footer /></Reveal>
          </div>
        </section>
      </main>
      <TerminalPopup />
    </>
  )
}
