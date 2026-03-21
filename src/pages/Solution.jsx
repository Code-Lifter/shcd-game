import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useGameStore, useGameDataStore } from '../store/gameStore'

// ─── Scoring constants (from original score.js) ───────────────
const POINTS = {
  COLONIAL:  15,
  HAYMARKET: 15,
  MOTIVE:    30,
  ITEM:      20,
  BURN_WIG:  20,
  BURN_UNIFORM: 20,
  LEAD_PENALTY: 5,
  HOLMES_LEADS: 5,
}

function getRating(score) {
  if (score >= 105) return 'You surpassed the master!'
  if (score >= 75)  return 'Excellent!'
  if (score >= 35)  return 'Good!'
  if (score >= 5)   return 'Okay.'
  return 'At least you tried.'
}

function calcScore(flags, leadsCount) {
  let score = 0
  const lines = []

  // Colonial Institute
  if (flags.visitedColonialInstitute) {
    score += POINTS.COLONIAL
    lines.push({ ok: true,  text: `Visited Colonial Institute (86 SW): +${POINTS.COLONIAL} pts` })
  } else {
    lines.push({ ok: false, text: `Missed: Colonial Institute (86 SW) (+${POINTS.COLONIAL} pts possible)` })
  }

  // Haymarket + motive
  if (flags.confirmedMotiveLocation) {
    score += POINTS.HAYMARKET + POINTS.MOTIVE
    lines.push({ ok: true,  text: `Visited Haymarket Theatre (4 SW): +${POINTS.HAYMARKET} pts` })
    lines.push({ ok: true,  text: `Understood Motive (revenge, via 4 SW): +${POINTS.MOTIVE} pts` })
  } else {
    lines.push({ ok: false, text: `Missed: Haymarket Theatre (4 SW) (+${POINTS.HAYMARKET} pts possible)` })
    lines.push({ ok: false, text: `Missed: Motive (+${POINTS.MOTIVE} pts possible)` })
  }

  // Items
  if (flags.foundFruit) {
    score += POINTS.ITEM
    lines.push({ ok: true,  text: `Acquired Rotten Fruit (28 WC): +${POINTS.ITEM} pts` })
  } else {
    lines.push({ ok: false, text: `Missed: Rotten Fruit (28 WC) (+${POINTS.ITEM} pts possible)` })
  }
  if (flags.foundKnife) {
    score += POINTS.ITEM
    lines.push({ ok: true,  text: `Acquired Sailor's Knife (28 WC): +${POINTS.ITEM} pts` })
  } else {
    lines.push({ ok: false, text: `Missed: Knife (28 WC) (+${POINTS.ITEM} pts possible)` })
  }

  // Wig & moustache
  if (flags.destroyedWigMoustache) {
    score += POINTS.BURN_WIG
    lines.push({ ok: true,  text: `Burned Wig & Moustache (68 WC): +${POINTS.BURN_WIG} pts` })
  } else {
    lines.push({ ok: false, text: `Missed: Burn Wig & Moustache (+${POINTS.BURN_WIG} pts possible)` })
  }

  // Uniform
  const correctUniform = flags.item_burned_68wc === 'burn_footman_uniform'
  const clueFound      = flags.confirmedFootmanUniformMissing
  if (correctUniform && clueFound) {
    score += POINTS.BURN_UNIFORM
    lines.push({ ok: true,  text: `Burned Footman's Uniform & found clue: +${POINTS.BURN_UNIFORM} pts` })
  } else if (correctUniform && !clueFound) {
    lines.push({ ok: false, text: `Burned Footman's Uniform but missed clue at 52 SW (+${POINTS.BURN_UNIFORM} pts possible)` })
  } else if (flags.item_burned_68wc) {
    const name = flags.item_burned_68wc.replace('burn_', '').replace(/_/g, ' ')
    lines.push({ ok: false, text: `Burned wrong item (${name}) — Footman's Uniform needed (+${POINTS.BURN_UNIFORM} pts possible)` })
  } else {
    lines.push({ ok: false, text: `Missed: Burn Footman's Uniform (+${POINTS.BURN_UNIFORM} pts possible)` })
  }

  // Lead penalty
  const extra   = Math.max(0, leadsCount - POINTS.HOLMES_LEADS)
  const penalty = extra * POINTS.LEAD_PENALTY
  score -= penalty
  if (extra > 0) {
    lines.push({ ok: false, text: `Lead penalty: ${extra} extra leads × ${POINTS.LEAD_PENALTY} pts = −${penalty} pts` })
  } else {
    lines.push({ ok: true,  text: `Leads within Holmes' limit (${leadsCount}/${POINTS.HOLMES_LEADS}): no penalty` })
  }

  return { score, lines }
}

// ═════════════════════════════════════════════════════════════
//  SOLUTION PAGE
// ═════════════════════════════════════════════════════════════
export default function Solution() {
  const navigate   = useNavigate()
  const { flags, leadsCount } = useGameStore()
  const { caseData } = useGameDataStore()

  const [outro, setOutro]   = useState(null)
  const [loading, setLoading] = useState(true)

  // caseData may not have loaded yet — fetch directly if needed
  useEffect(() => {
    if (caseData?.outro) {
      setOutro(caseData)
      setLoading(false)
    } else {
      fetch('/json/caseIntro.json')
        .then(r => r.json())
        .then(data => { setOutro(data); setLoading(false) })
        .catch(() => setLoading(false))
    }
  }, [caseData])

  if (loading) {
    return <p style={{ fontFamily: 'var(--font-prose)', color: 'var(--fog)', textAlign: 'center', padding: '2rem', fontStyle: 'italic' }}>Consulting Holmes...</p>
  }

  const { score, lines } = calcScore(flags, leadsCount)
  const rating           = getRating(score)
  const outroText        = outro?.outro || ''
  const summary          = outro?.case_summary || {}
  const leads            = summary.leads || []
  const holmesDesc       = summary.case_description || ''

  const outroParas = outroText.split('\n').filter(Boolean)

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>

      {/* ── Title ── */}
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.8rem, 5vw, 2.8rem)', color: 'var(--stamp)', textAlign: 'center', marginBottom: '1rem' }}>
        The Verdict
      </h2>

      {/* ── Solution Narrative ── */}
      <div className="section-header" style={{ marginBottom: '1rem' }}>Solution Narrative</div>
      <div className="story-prose">
        {outroParas.map((p, i) => <p key={i} style={{ marginBottom: '0.85rem' }}>{p}</p>)}
      </div>

      <div className="divider" style={{ margin: '1.5rem 0' }} />

      {/* ── Holmes' Solution ── */}
      <div className="section-header" style={{ marginBottom: '1rem' }}>Holmes' Solution</div>
      <div className="story-prose">
        <p style={{ marginBottom: '0.75rem' }}>{holmesDesc}</p>
        {leads.length > 0 && (
          <div style={{ marginBottom: '0.75rem' }}>
            <p style={{ marginBottom: '0.35rem' }}><strong>Key leads:</strong></p>
            {leads.map((l, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.3rem' }}>
                <span className="address-tag" style={{ fontSize: '0.5rem' }}>{l.name.match(/\(([^)]+)\)/)?.[1] || '—'}</span>
                <span style={{ fontFamily: 'var(--font-prose)', fontSize: '0.95rem' }}>{l.name.replace(/\s*\([^)]*\)/, '').trim()}</span>
              </div>
            ))}
          </div>
        )}
        <p>Holmes scored <strong>100 points</strong>.</p>
      </div>

      <div className="divider" style={{ margin: '1.5rem 0' }} />

      {/* ── Your Results ── */}
      <div className="section-header" style={{ marginBottom: '1rem' }}>Your Results</div>

      <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.85rem', color: 'var(--fog)', marginBottom: '1rem' }}>
        Total leads followed: <strong style={{ color: 'var(--ink)' }}>{leadsCount}</strong>
      </p>

      {/* Score breakdown */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', marginBottom: '1.5rem' }}>
        {lines.map((line, i) => (
          <div key={i} style={{
            display: 'flex',
            gap: '0.6rem',
            alignItems: 'flex-start',
            padding: '0.4rem 0.6rem',
            background: line.ok ? 'rgba(45,74,56,0.08)' : 'rgba(139,26,26,0.06)',
            border: `1px solid ${line.ok ? 'var(--green-lt)' : 'rgba(139,26,26,0.25)'}`,
            borderLeft: `4px solid ${line.ok ? 'var(--green-mid)' : 'var(--stamp)'}`,
          }}>
            <span style={{ flexShrink: 0, fontSize: '0.8rem' }}>{line.ok ? '✅' : '❌'}</span>
            <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', color: 'var(--ink)', lineHeight: 1.4 }}>{line.text}</span>
          </div>
        ))}
      </div>

      {/* Final score box */}
      <div style={{
        padding: '1.25rem',
        background: 'var(--green-dk)',
        border: '2px solid var(--gold-dk)',
        textAlign: 'center',
        marginBottom: '1.5rem',
      }}>
        <p style={{ fontFamily: 'var(--font-stamp)', fontSize: '0.65rem', color: 'var(--gold-dk)', letterSpacing: '0.15em', marginBottom: '0.5rem' }}>
          FINAL SCORE
        </p>
        <p style={{ fontFamily: 'var(--font-display)', fontSize: '3rem', color: 'var(--gold-lt)', lineHeight: 1, marginBottom: '0.5rem' }}>
          {score}
        </p>
        <p style={{ fontFamily: 'var(--font-prose)', fontStyle: 'italic', fontSize: '1.1rem', color: 'var(--parchment)' }}>
          {rating}
        </p>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <button className="btn-victorian" style={{ width: 'auto', padding: '0.65rem 2rem' }} onClick={() => navigate('/')}>
          Return to Baker Street
        </button>
      </div>

    </motion.div>
  )
}