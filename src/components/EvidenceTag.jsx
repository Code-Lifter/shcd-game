import { motion } from 'framer-motion'

// Renders A, B, C as hand-drawn pen circles — like circling a letter on paper
export default function EvidenceTag({ letter, found }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.3rem' }}>
      
      <div style={{ position: 'relative', width: '3rem', height: '3rem' }}>
        <svg
          viewBox="0 0 52 52"
          width="52"
          height="52"
          style={{ position: 'absolute', top: 0, left: 0 }}
        >
          {found ? (
            // ── Found: animated pen-circle drawn around the letter ──
            // Two overlapping slightly-offset ellipses = hand-drawn feel
            <>
              <motion.ellipse
                cx="26" cy="26" rx="20" ry="19"
                fill="none"
                stroke="#2d4a38"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                // Slightly rotated for hand-drawn feel
                style={{ transform: 'rotate(-6deg)', transformOrigin: '26px 26px' }}
                // Draw-on animation
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.7, ease: 'easeInOut' }}
              />
              <motion.ellipse
                cx="26" cy="27" rx="18" ry="17"
                fill="none"
                stroke="#2d4a38"
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeDasharray="3 2"
                style={{ transform: 'rotate(4deg)', transformOrigin: '26px 26px' }}
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 0.4 }}
                transition={{ duration: 0.6, ease: 'easeInOut', delay: 0.3 }}
              />
            </>
          ) : (
            // ── Not found: faint dashed incomplete circle ──
            <ellipse
              cx="26" cy="26" rx="20" ry="19"
              fill="none"
              stroke="#7a6a50"
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeDasharray="4 3"
              style={{ transform: 'rotate(-6deg)', transformOrigin: '26px 26px', opacity: 0.4 }}
            />
          )}

          {/* The letter itself */}
          <text
            x="26" y="32"
            textAnchor="middle"
            fontFamily="'Rock Salt', cursive"
            fontSize="15"
            fill={found ? '#2d4a38' : '#9e9080'}
            fontWeight={found ? 'bold' : 'normal'}
            style={{ userSelect: 'none' }}
          >
            {letter}
          </text>
        </svg>
      </div>

      {/* Label */}
      <span style={{
        fontFamily: 'var(--font-body)',
        fontSize: '0.55rem',
        letterSpacing: '0.06em',
        textTransform: 'uppercase',
        color: found ? 'var(--green-mid)' : 'var(--fog)',
        transition: 'color 0.3s',
      }}>
        {found ? 'Circled' : '—'}
      </span>
    </div>
  )
}