import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'

export default function Introduction() {
  const [caseData, setCaseData] = useState(null)
  useEffect(() => {
    fetch('/json/caseIntro.json').then(r => r.json()).then(setCaseData).catch(console.error)
  }, [])

  if (!caseData) {
    return (
      <p style={{ fontFamily: 'var(--font-prose)', color: 'var(--fog)', padding: '2rem', textAlign: 'center', fontStyle: 'italic' }}>
        Consulting the case files...
      </p>
    )
  }

  const lines = (caseData.intro || '').split('\n').filter(Boolean)
  const date  = caseData.date || ''

  return (
    <div>
      <motion.h2
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
        style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.8rem, 5vw, 2.8rem)', color: 'var(--stamp)', textAlign: 'center', marginBottom: '1.25rem' }}
      >
        Case Briefing
      </motion.h2>

      {date && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
          className="divider"
          style={{ marginBottom: '1.25rem' }}
        >
          {date}
        </motion.div>
      )}

      <motion.div
        className="story-prose"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
      >
        {lines.map((line, i) => (
          <p key={i} style={{ marginBottom: i < lines.length - 1 ? '1rem' : 0 }}>{line}</p>
        ))}
      </motion.div>

    </div>
  )
}