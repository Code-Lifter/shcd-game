import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const TABS = [
  { id: 'map',        label: '🗺️ Map',        path: '/media/images/map.png' },
  { id: 'newspaper',  label: '📰 Newspaper',  path: '/media/images/newspaper.jpeg' },
  { id: 'directory',  label: '📖 Directory',  path: '/media/images/directory.jpeg' },
  { id: 'informants', label: '👥 Informants', path: '/media/images/informants.jpeg' },
]

export default function DossierPanel({ isOpen, onClose }) {
  const [activeTab, setActiveTab] = useState('map')

  const activeItem = TABS.find(t => t.id === activeTab)

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            key="dossier-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            style={{
              position: 'fixed', inset: 0, zIndex: 60,
              background: 'rgba(0,0,0,0.65)',
              backdropFilter: 'blur(2px)',
            }}
          />

          {/* Panel */}
          <motion.div
            key="dossier-panel"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 280 }}
            style={{
              position: 'fixed',
              top: 0, right: 0, bottom: 0,
              zIndex: 70,
              width: 'min(520px, 95vw)',
              display: 'flex',
              flexDirection: 'column',
              background: '#c8a96e',   /* manila folder colour */
              boxShadow: '-8px 0 40px rgba(0,0,0,0.6)',
            }}
          >
            {/* Folder header — the "flap" */}
            <div style={{
              background: '#b8954e',
              padding: '1rem 1.25rem 0.75rem',
              borderBottom: '2px solid #8a6a2e',
              position: 'relative',
            }}>
              {/* Folder label */}
              <div style={{
                display: 'inline-block',
                background: '#f0e6cc',
                border: '1px solid #8a6a2e',
                padding: '0.2rem 1.2rem',
                fontFamily: 'var(--font-stamp)',
                fontSize: '0.6rem',
                color: '#2a1a0e',
                letterSpacing: '0.12em',
                transform: 'rotate(-0.5deg)',
                boxShadow: '1px 1px 3px rgba(0,0,0,0.2)',
                marginBottom: '0.5rem',
              }}>
                CASE DOSSIER — CONFIDENTIAL
              </div>

              {/* Close button */}
              <button
                onClick={onClose}
                style={{
                  position: 'absolute', top: '0.75rem', right: '1rem',
                  background: 'transparent',
                  border: '1px solid #8a6a2e',
                  color: '#2a1a0e',
                  width: '1.8rem', height: '1.8rem',
                  cursor: 'pointer',
                  fontSize: '0.8rem',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}
              >
                ✕
              </button>

              {/* Tabs — look like folder dividers */}
              <div style={{ display: 'flex', gap: '3px', marginTop: '0.5rem' }}>
                {TABS.map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    style={{
                      flex: 1,
                      padding: '0.4rem 0.25rem',
                      background: activeTab === tab.id ? '#f0e6cc' : '#a07840',
                      border: '1px solid #8a6a2e',
                      borderBottom: activeTab === tab.id ? '1px solid #f0e6cc' : '1px solid #8a6a2e',
                      color: activeTab === tab.id ? '#2a1a0e' : '#f0e6cc',
                      fontFamily: 'var(--font-body)',
                      fontSize: '0.62rem',
                      cursor: 'pointer',
                      transition: 'all 0.15s',
                      letterSpacing: '0.03em',
                      borderRadius: '2px 2px 0 0',
                      marginBottom: activeTab === tab.id ? '-1px' : '0',
                      position: 'relative',
                      zIndex: activeTab === tab.id ? 2 : 1,
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Content area */}
            <div style={{
              flex: 1,
              background: '#f0e6cc',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
            }}>
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  style={{ flex: 1, display: 'flex', flexDirection: 'column' }}
                >
                  {/* Image preview */}
                  <div style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '1rem',
                    overflow: 'hidden',
                  }}>
                    <img
                      src={activeItem.path}
                      alt={activeItem.label}
                      style={{
                        maxWidth: '100%',
                        maxHeight: '100%',
                        objectFit: 'contain',
                        boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
                        border: '1px solid #c8b488',
                      }}
                      onError={e => {
                        e.currentTarget.style.display = 'none'
                        e.currentTarget.nextSibling.style.display = 'flex'
                      }}
                    />
                    {/* Fallback if image missing */}
                    <div style={{
                      display: 'none',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '0.5rem',
                      color: 'var(--fog)',
                      fontFamily: 'var(--font-prose)',
                      fontStyle: 'italic',
                    }}>
                      <span style={{ fontSize: '2rem' }}>📄</span>
                      <p style={{ fontSize: '0.85rem' }}>File not found in archive</p>
                      <p style={{ fontSize: '0.7rem' }}>Expected: {activeItem.path}</p>
                    </div>
                  </div>

                  {/* Open full size link */}
                  <div style={{
                    padding: '0.6rem 1rem',
                    borderTop: '1px solid #c8b488',
                    display: 'flex',
                    justifyContent: 'flex-end',
                    background: '#e8d8b0',
                  }}>
                    <button
                      className="btn-victorian"
                      style={{ fontSize: '0.7rem' }}
                      onClick={() => window.open(activeItem.path, '_blank')}
                    >
                      Open Full Size ↗
                    </button>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
