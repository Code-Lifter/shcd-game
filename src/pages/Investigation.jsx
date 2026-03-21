import { useEffect, useState, useRef } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useGameStore, useGameDataStore } from '../store/gameStore'
import { showToast } from '../components/ToastManager'

// ─────────────────────────────────────────────────────────────
//  Apply updates block from locations.json
// ─────────────────────────────────────────────────────────────
function applyUpdates(updates, store) {
  if (!updates || typeof updates !== 'object') return
  const { setFlag, addLetter } = store
  Object.entries(updates).forEach(([key, value]) => {
    if (key === 'circlesLetter') {
      addLetter(value)
      showToast(`Letter ${value} circled!`, 'success')
    } else {
      setFlag(key, value)
    }
  })
}

// ─────────────────────────────────────────────────────────────
//  Resolve what to show for a location given current letters
// ─────────────────────────────────────────────────────────────
function resolveLocation(loc, letters) {
  if (!loc) return { text: '', actions: [] }

  // Simple location
  if (!loc.conditions) {
    return {
      text:        loc.text || '',
      actions:     loc.actions || [],
      autoUpdates: loc.updatesGameState || null,
      autoLetter:  loc.circlesLetter || null,
    }
  }

  const baseText = loc.baseText || ''
  const cond     = loc.conditions[0]

  if (cond.check === 'requiresLetter') {
    if (!letters.includes(cond.letter)) {
      return { text: baseText, blocked: cond.promptIfFalse, actions: [] }
    }

    const success  = cond.onSuccess
    const followUp = success.followUpConditions?.[0]

    if (followUp) {
      if (!letters.includes(followUp.letter)) {
        return {
          text:        [baseText, success.text].filter(Boolean).join('\n\n'),
          blocked:     followUp.promptIfFalse,
          actions:     [],
          autoUpdates: success.updates || null,
        }
      }
      return {
        text:        [baseText, success.text, followUp.onSuccess.text].filter(Boolean).join('\n\n'),
        actions:     followUp.onSuccess.actions || [],
        autoUpdates: success.updates || null,
      }
    }

    return {
      text:        [baseText, success.text].filter(Boolean).join('\n\n'),
      actions:     success.actions || [],
      autoUpdates: success.updates || null,
    }
  }

  return { text: baseText, actions: [] }
}

// ─────────────────────────────────────────────────────────────
//  Prose renderer — newspaper book style with drop cap
// ─────────────────────────────────────────────────────────────
function ProseText({ text }) {
  if (!text) return null

  // Split on double newline to get paragraphs
  const paragraphs = text
    .split(/\n\n+/)
    .map(p => p.replace(/\n/g, ' ').trim())
    .filter(Boolean)

  return (
    <div className="story-prose">
      {paragraphs.map((para, i) => (
        <p key={i} style={{ marginBottom: i < paragraphs.length - 1 ? '1rem' : 0 }}>
          {para}
        </p>
      ))}
    </div>
  )
}

// ═════════════════════════════════════════════════════════════
//  MAIN PAGE
// ═════════════════════════════════════════════════════════════
export default function Investigation() {
  const [searchParams] = useSearchParams()
  const navigate       = useNavigate()
  const view           = searchParams.get('view')

  const store = useGameStore()
  const { currentLocation, letters, flags, setFlag, addLetter, lockLocation } = store
  const { locations } = useGameDataStore()

  const [activeSequence, setActiveSequence] = useState(null)
  const [awardedLetter, setAwardedLetter]   = useState(null)
  const appliedRef = useRef(null)

  useEffect(() => {
    setActiveSequence(null)
    setAwardedLetter(null)
    appliedRef.current = null
  }, [currentLocation])

  if (view === 'questions') return <QuestionsView onBack={() => navigate('/investigate')} />
  if (view === 'credits')   return <CreditsView   onBack={() => navigate('/investigate')} />

  if (!currentLocation || !locations[currentLocation]) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2.2rem', color: 'var(--stamp)', marginBottom: '0.75rem' }}>
          The Investigation
        </h2>
        <div className="divider">— Awaiting Your Direction —</div>
        <p className="story-prose" style={{ color: 'var(--fog)', fontStyle: 'italic', marginTop: '1rem' }}>
          Select a district above to begin your investigation.
        </p>
      </motion.div>
    )
  }

  const loc      = locations[currentLocation]
  const resolved = resolveLocation(loc, letters)
  const isLocked = store.lockedLocations.includes(currentLocation)

  // Apply auto-updates once per location visit
  useEffect(() => {
    if (appliedRef.current === currentLocation) return
    appliedRef.current = currentLocation
    if (resolved.autoUpdates) applyUpdates(resolved.autoUpdates, store)
    if (resolved.autoLetter)  { addLetter(resolved.autoLetter); setAwardedLetter(resolved.autoLetter); showToast(`Letter ${resolved.autoLetter} circled!`, 'success') }
    if (loc?.circlesLetter && !resolved.autoLetter) { addLetter(loc.circlesLetter); setAwardedLetter(loc.circlesLetter); showToast(`Letter ${loc.circlesLetter} circled!`, 'success') }
    if (loc?.updatesGameState && !resolved.autoUpdates) applyUpdates(loc.updatesGameState, store)
  }, [currentLocation])

  const display        = activeSequence || resolved
  const displayActions = display.actions || []

  const handleAction = (action) => {
    const cons = action.consequences || {}
    if (cons.locksLocation)     lockLocation(currentLocation)
    if (cons.endsInteraction)   { navigate('/'); return }
    if (cons.triggersSequence)  {
      const seq = loc?.sequences?.[cons.triggersSequence]
      if (seq) { applyUpdates(seq.updates, store); setActiveSequence(seq) }
    }
  }

  const handleChoice = (choiceId, parentAction) => {
    const cons = parentAction.consequences || {}
    if (cons.recordsChoice) setFlag(cons.recordsChoice, choiceId)
    setFlag('burnedOneUniformChoice_68wc', true)
    showToast('Choice recorded.', 'info')
    if (cons.triggersSequence) {
      const seq = loc?.sequences?.[cons.triggersSequence]
      if (seq) { applyUpdates(seq.updates, store); setActiveSequence(seq) }
    }
  }

  return (
    <motion.div
      key={currentLocation + (activeSequence?.id || '')}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      {/* ── Location header — address tag ONCE, centred ── */}
      <div style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
        <span className="address-tag">{currentLocation}</span>
      </div>

      {isLocked && !activeSequence && (
        <div style={{ marginBottom: '1rem', padding: '0.45rem 0.75rem', background: 'rgba(139,26,26,0.07)', border: '1px solid var(--stamp)', fontFamily: 'var(--font-body)', fontSize: '0.78rem', color: 'var(--stamp)' }}>
          🔒 This location is sealed. You may not return.
        </div>
      )}

      <div className="divider" />

      {/* Story text — instant, no typewriter */}
      <ProseText text={display.text} />

      {/* Actions */}
      {displayActions.length > 0 && (
        <div style={{ marginTop: '1.5rem' }}>
          <div className="divider">— What do you do? —</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {displayActions.map((action, i) => {
              if (action.choices?.length > 0) {
                const done = !!flags.burnedOneUniformChoice_68wc
                return (
                  <div key={i}>
                    <p style={{ fontFamily: 'var(--font-prose)', fontStyle: 'italic', color: 'var(--fog)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                      {action.text}
                    </p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', paddingLeft: '0.5rem' }}>
                      {action.choices.map(choice => (
                        <button key={choice.id} className="btn-action" disabled={done}
                          onClick={() => handleChoice(choice.id, action)}>
                          {choice.text}
                        </button>
                      ))}
                    </div>
                  </div>
                )
              }
              const disabled = action.id === 'attempt_break_in_68wc' && isLocked
              return (
                <button key={i} className="btn-action" disabled={disabled}
                  onClick={() => handleAction(action)}>
                  {action.text}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* ── Letter notices — always at the bottom ── */}
      {(display.blocked || awardedLetter) && (
        <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>

          {/* Blocked — needs a letter */}
          {display.blocked && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              style={{
                padding: '0.65rem 0.9rem',
                background: 'rgba(139,26,26,0.06)',
                border: '1px solid var(--stamp)',
                borderLeft: '4px solid var(--stamp)',
                display: 'flex', alignItems: 'center', gap: '0.75rem',
              }}
            >
              <span style={{ fontSize: '1.1rem', flexShrink: 0 }}>🔍</span>
              <p style={{ fontFamily: 'var(--font-prose)', fontStyle: 'italic', color: 'var(--stamp)', fontSize: '0.92rem', lineHeight: 1.4 }}>
                {display.blocked}
              </p>
            </motion.div>
          )}

          {/* Awarded — got a letter */}
          {awardedLetter && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              style={{
                padding: '0.65rem 0.9rem',
                background: 'rgba(45,74,56,0.1)',
                border: '1px solid var(--green-lt)',
                borderLeft: '4px solid var(--green-mid)',
                display: 'flex', alignItems: 'center', gap: '0.75rem',
              }}
            >
              {/* Mini pen-circle badge */}
              <svg width="36" height="36" viewBox="0 0 36 36" style={{ flexShrink: 0 }}>
                <ellipse cx="18" cy="18" rx="14" ry="14"
                  fill="none" stroke="#2d4a38" strokeWidth="2.5"
                  strokeDasharray="2 1"
                  strokeLinecap="round"
                  style={{ transform: 'rotate(-8deg)', transformOrigin: '18px 18px' }}
                />
                <text x="18" y="23" textAnchor="middle"
                  fontFamily="'Rock Salt', cursive" fontSize="12"
                  fill="#2d4a38" fontWeight="bold">
                  {awardedLetter}
                </text>
              </svg>
              <div>
                <p style={{ fontFamily: 'var(--font-stamp)', fontSize: '0.5rem', color: 'var(--green-mid)', letterSpacing: '0.12em', marginBottom: '0.2rem' }}>
                  LETTER {awardedLetter} CIRCLED
                </p>
                <p style={{ fontFamily: 'var(--font-prose)', fontStyle: 'italic', fontSize: '0.9rem', color: 'var(--ink)', lineHeight: 1.4 }}>
                  You have circled letter {awardedLetter} in your notes. Return to locations that required this letter.
                </p>
              </div>
            </motion.div>
          )}

        </div>
      )}

    </motion.div>
  )
}

// ─────────────────────────────────────────────────────────────
//  QUESTIONS
// ─────────────────────────────────────────────────────────────
function QuestionsView({ onBack }) {
  const [data, setData] = useState(null)
  useEffect(() => {
    fetch('/json/questions.json').then(r => r.json()).then(setData).catch(() => setData({ questions: [] }))
  }, [])
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', color: 'var(--stamp)', marginBottom: '1rem' }}>
        Case Questions
      </h2>
      <div className="divider">— For Your Consideration —</div>
      {data?.questions?.map(q => (
        <div key={q.number} style={{ marginBottom: '1.5rem', display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
          <span className="address-tag" style={{ marginTop: '0.2rem', flexShrink: 0 }}>Q{q.number}</span>
          <p className="story-prose">{q.question}</p>
        </div>
      ))}
      <button className="btn-victorian" style={{ width: 'auto', padding: '0.5rem 1.5rem', marginTop: '0.5rem' }} onClick={onBack}>
        ← Back to Case
      </button>
    </motion.div>
  )
}

// ─────────────────────────────────────────────────────────────
//  CREDITS
// ─────────────────────────────────────────────────────────────
function CreditsView({ onBack }) {
  const [data, setData] = useState(null)
  useEffect(() => {
    fetch('/json/credit.json').then(r => r.json()).then(setData).catch(() => setData({}))
  }, [])
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', color: 'var(--stamp)', marginBottom: '1rem' }}>
        Credits
      </h2>
      <div className="divider" />
      <div className="story-prose" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {data?.case_writer  && <p><strong>Case Written By:</strong> {data.case_writer}</p>}
        {data?.authors?.length > 0 && <p><strong>Authors:</strong> {data.authors.join(', ')}</p>}
        {data?.illustrators?.length > 0 && <p><strong>Illustrators:</strong> {data.illustrators.join(', ')}</p>}
        {data?.publisher    && <p><strong>Published By:</strong> {data.publisher}</p>}
        {data?.copyright    && <p style={{ fontStyle: 'italic', color: 'var(--fog)', marginTop: '0.5rem' }}>{data.copyright}</p>}
        {data?.website_creator && (
          <>
            <div className="divider" style={{ margin: '1rem 0' }} />
            <p><strong>Web Adaptation:</strong> {data.website_creator.name}</p>
            {data.website_creator.discord && <p><strong>Discord:</strong> {data.website_creator.discord}</p>}
          </>
        )}
      </div>
      <button className="btn-victorian" style={{ width: 'auto', padding: '0.5rem 1.5rem', marginTop: '1.5rem' }} onClick={onBack}>
        ← Back to Case
      </button>
    </motion.div>
  )
}