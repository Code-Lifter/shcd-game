import { Outlet, useLocation } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Toolbox from './Toolbox'
import ToastManager from './ToastManager'

export default function Layout() {
  const [caseTitle, setCaseTitle] = useState('Loading...')
  const [toolboxOpen, setToolboxOpen] = useState(false)
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768)
  const location = useLocation()

  useEffect(() => {
    fetch('/json/caseIntro.json')
      .then(r => r.json())
      .then(data => { if (data['case title']) setCaseTitle(data['case title']) })
      .catch(() => setCaseTitle('Sherlock Holmes: Consulting Detective'))
  }, [])

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => setToolboxOpen(false), [location.pathname])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden', background: 'var(--green-dk)' }}>

      {/* ── Header ── */}
      <header className="texture-green" style={{
        borderBottom: '2px solid var(--gold-dk)',
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0.9rem 3rem',
        flexShrink: 0,
      }}>
        {/* Corner ornaments */}
        <span style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--gold-dk)', fontFamily: 'var(--font-stamp)', fontSize: '0.6rem' }}>◈</span>
        <span style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--gold-dk)', fontFamily: 'var(--font-stamp)', fontSize: '0.6rem' }}>◈</span>

        {/* Decorative rule above title */}
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3px', background: 'linear-gradient(90deg, transparent, var(--gold-dk), transparent)' }} />

        <h1 style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'clamp(1.5rem, 4vw, 2.5rem)',
          color: 'var(--gold-lt)',
          textShadow: '0 2px 12px rgba(0,0,0,0.5)',
          letterSpacing: '0.02em',
          textAlign: 'center',
        }}>
          {caseTitle}
        </h1>

        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '1px', background: 'linear-gradient(90deg, transparent, var(--gold-dk), transparent)' }} />
      </header>

      {/* ── Main ── */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>

        {/* Parchment story area — fixed height, inner content scrolls */}
        <main style={{
          flex: 1,
          overflow: 'hidden',          /* main never scrolls */
          padding: '1rem',
          background: 'var(--green-mid)',
          display: 'flex',
          flexDirection: 'column',
        }}>
          <div className="parchment" style={{
            maxWidth: '46rem',
            width: '100%',
            margin: '0 auto',
            flex: 1,                   /* fill available height */
            overflow: 'hidden',        /* clip to the parchment edge */
            display: 'flex',
            flexDirection: 'column',
            boxShadow: '0 4px 32px rgba(0,0,0,0.5), 0 0 0 1px var(--parchment-sh)',
            position: 'relative',
          }}>
            {/* Top gold rule */}
            <div style={{ flexShrink: 0, height: '3px', background: 'linear-gradient(90deg, var(--gold-dk), var(--gold), var(--gold-dk))' }} />

            {/* Scrollable content area */}
            <div style={{
              flex: 1,
              overflowY: 'auto',
              padding: 'var(--panel-pad) calc(var(--panel-pad) * 1.5)',
              scrollbarWidth: 'thin',
              scrollbarColor: 'var(--gold-dk) var(--parchment-dk)',
            }}>
              <AnimatePresence mode="wait">
                <motion.div
                  key={location.pathname + location.search}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  transition={{ duration: 0.28 }}
                >
                  <Outlet />
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Bottom gold rule */}
            <div style={{ flexShrink: 0, height: '3px', background: 'linear-gradient(90deg, var(--gold-dk), var(--gold), var(--gold-dk))' }} />
          </div>
        </main>

        {/* Desktop sidebar */}
        {!isMobile && (
          <aside className="texture-green" style={{
            width: '275px',
            flexShrink: 0,
            borderLeft: '2px solid var(--gold-dk)',
            overflowY: 'auto',
          }}>
            <Toolbox />
          </aside>
        )}
      </div>

      {/* Mobile FAB */}
      {isMobile && (
        <button onClick={() => setToolboxOpen(o => !o)} style={{
          position: 'fixed', bottom: '1.25rem', right: '1.25rem', zIndex: 50,
          width: '3.25rem', height: '3.25rem', borderRadius: '50%',
          background: toolboxOpen ? 'var(--stamp)' : 'var(--gold)',
          color: toolboxOpen ? 'var(--parchment)' : 'var(--green-dk)',
          border: '2px solid rgba(255,255,255,0.15)',
          fontSize: '1.3rem', boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
          cursor: 'pointer', transition: 'background 0.2s',
        }}>
          {toolboxOpen ? '✕' : '🔍'}
        </button>
      )}

      {/* Mobile drawer */}
      <AnimatePresence>
        {isMobile && toolboxOpen && (
          <>
            <motion.div key="bd" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setToolboxOpen(false)}
              style={{ position: 'fixed', inset: 0, zIndex: 30, background: 'rgba(0,0,0,0.65)' }} />
            <motion.div key="dr"
              initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 260 }}
              className="texture-green" style={{ position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 40, maxHeight: '82vh', overflowY: 'auto', borderTop: '2px solid var(--gold-dk)' }}>
              <Toolbox />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <ToastManager />
    </div>
  )
}