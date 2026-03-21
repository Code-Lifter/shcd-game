import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useGameStore } from '../store/gameStore'

// District buttons — no SVG map needed
const DISTRICT_ORDER = ['WC', 'SW', 'NW', 'N', 'EC', 'E', 'SE', 'S']

export default function MapSelector({ locations = {}, onSelect }) {
  const [selected, setSelected] = useState(null)
  const { visitedLocations, lockedLocations } = useGameStore()

  const keys = Object.keys(locations)

  // Group by district
  const byDistrict = {}
  keys.forEach(addr => {
    const parts    = addr.trim().split(' ')
    const district = parts[parts.length - 1].toUpperCase()
    if (!byDistrict[district]) byDistrict[district] = []
    byDistrict[district].push(addr)
  })

  if (keys.length === 0) {
    return (
      <p style={{ fontFamily: 'var(--font-prose)', fontStyle: 'italic', fontSize: '0.75rem', color: 'var(--gold-dk)', textAlign: 'center', padding: '0.75rem 0' }}>
        Consulting the street directory...
      </p>
    )
  }

  const activeDistricts = DISTRICT_ORDER.filter(d => byDistrict[d]?.length > 0)

  return (
    <div>
      {/* ── District buttons ── */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '0.3rem',
        marginBottom: '0.4rem',
      }}>
        {activeDistricts.map(d => {
          const locs    = byDistrict[d] || []
          const visited = locs.filter(a => visitedLocations.includes(a)).length
          const isOpen  = selected === d

          return (
            <button
              key={d}
              onClick={() => setSelected(prev => prev === d ? null : d)}
              style={{
                padding: '0.4rem 0.2rem',
                background: isOpen
                  ? 'var(--gold)'
                  : visited > 0
                    ? 'var(--green-lt)'
                    : 'var(--green-mid)',
                border: `1px solid ${isOpen ? 'var(--gold)' : 'var(--gold-dk)'}`,
                color: isOpen
                  ? 'var(--green-dk)'
                  : visited > 0
                    ? 'var(--gold-lt)'
                    : 'var(--gold)',
                fontFamily: 'var(--font-stamp)',
                fontSize: '0.55rem',
                letterSpacing: '0.05em',
                cursor: 'pointer',
                transition: 'all 0.15s',
                position: 'relative',
              }}
            >
              {d}
              {/* visited dot */}
              {visited > 0 && (
                <span style={{
                  position: 'absolute',
                  top: '2px',
                  right: '3px',
                  width: '5px',
                  height: '5px',
                  borderRadius: '50%',
                  background: isOpen ? 'var(--green-dk)' : 'var(--gold)',
                }} />
              )}
            </button>
          )
        })}
      </div>

      {/* ── Location list for selected district ── */}
      <AnimatePresence>
        {selected && byDistrict[selected] && (
          <motion.div
            key={selected}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            style={{ overflow: 'hidden' }}
          >
            <div style={{
              border: '1px solid var(--gold-dk)',
              background: 'var(--parchment)',
              overflow: 'hidden',
            }}>
              {/* Header */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.3rem 0.6rem',
                background: 'var(--green-dk)',
                borderBottom: '1px solid var(--gold-dk)',
              }}>
                <span style={{ fontFamily: 'var(--font-stamp)', fontSize: '0.5rem', color: 'var(--gold-lt)', letterSpacing: '0.12em' }}>
                  {selected} District
                </span>
                <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.6rem', color: 'var(--gold-dk)' }}>
                  {byDistrict[selected].length} locations
                </span>
              </div>

              {/* Scrollable list */}
              <div style={{
                maxHeight: '200px',
                overflowY: 'auto',
                padding: '0.3rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.25rem',
                scrollbarWidth: 'thin',
                scrollbarColor: 'var(--gold-dk) var(--parchment-dk)',
              }}>
                {byDistrict[selected]
                  .sort((a, b) => parseInt(a) - parseInt(b))
                  .map(addr => {
                    const visited = visitedLocations.includes(addr)
                    const locked  = lockedLocations.includes(addr)
                    const num     = addr.split(' ')[0]
                    const dist    = addr.split(' ').slice(1).join(' ')

                    return (
                      <button
                        key={addr}
                        disabled={locked}
                        onClick={() => { onSelect(addr); setSelected(null) }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.45rem',
                          width: '100%',
                          padding: '0.38rem 0.5rem',
                          // ── VISITED = clearly different ──
                          background: visited
                            ? '#2d4a38'           // dark green
                            : 'var(--parchment)',  // cream
                          border: visited
                            ? '1px solid var(--gold-dk)'
                            : '1px solid var(--parchment-dk)',
                          cursor: locked ? 'not-allowed' : 'pointer',
                          textAlign: 'left',
                          transition: 'background 0.15s',
                          opacity: locked ? 0.4 : 1,
                        }}
                        onMouseEnter={e => {
                          if (!locked) e.currentTarget.style.background = visited ? '#3d5e48' : 'var(--parchment-dk)'
                        }}
                        onMouseLeave={e => {
                          if (!locked) e.currentTarget.style.background = visited ? '#2d4a38' : 'var(--parchment)'
                        }}
                      >
                        {/* Number badge */}
                        <span style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          minWidth: '1.75rem',
                          padding: '0.08rem 0.28rem',
                          background: visited ? 'var(--gold)' : 'var(--green-dk)',
                          color: visited ? 'var(--green-dk)' : 'var(--gold-lt)',
                          fontFamily: 'var(--font-stamp)',
                          fontSize: '0.5rem',
                          letterSpacing: '0.04em',
                          border: '1px solid var(--gold-dk)',
                          flexShrink: 0,
                          fontWeight: visited ? 'bold' : 'normal',
                        }}>
                          {num}
                        </span>

                        {/* District text */}
                        <span style={{
                          fontFamily: 'var(--font-body)',
                          fontSize: '0.72rem',
                          color: visited ? 'var(--gold-lt)' : locked ? '#888' : 'var(--ink)',
                          fontStyle: visited ? 'italic' : 'normal',
                          flex: 1,
                        }}>
                          {dist}
                        </span>

                        {/* Status icon */}
                        <span style={{ fontSize: '0.6rem', flexShrink: 0 }}>
                          {locked ? '🔒' : visited ? '✓' : ''}
                        </span>
                      </button>
                    )
                  })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}