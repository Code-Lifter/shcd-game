import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'

// Generates a looping ambient fireplace/gas lamp sound via Web Audio API
// No external files needed — synthesised directly in the browser

export default function AmbientSound() {
  const [playing, setPlaying]   = useState(false)
  const [volume, setVolume]     = useState(0.25)
  const audioCtxRef  = useRef(null)
  const nodesRef     = useRef({})

  const startAmbience = (vol) => {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    audioCtxRef.current = ctx

    const masterGain = ctx.createGain()
    masterGain.gain.value = vol
    masterGain.connect(ctx.destination)

    // ── Brown noise (fire crackle base) ──────────────────────────
    const bufferSize = ctx.sampleRate * 4
    const buffer     = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data       = buffer.getChannelData(0)
    let lastOut = 0
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1
      data[i] = (lastOut + 0.02 * white) / 1.02
      lastOut  = data[i]
      data[i] *= 3.5   // boost
    }
    const noiseSource = ctx.createBufferSource()
    noiseSource.buffer = buffer
    noiseSource.loop   = true

    // Low-pass filter to make it warm / muffled
    const lpf = ctx.createBiquadFilter()
    lpf.type            = 'lowpass'
    lpf.frequency.value = 400
    lpf.Q.value         = 0.5

    noiseSource.connect(lpf)
    lpf.connect(masterGain)
    noiseSource.start()

    // ── Subtle hiss (gas lamp) ───────────────────────────────────
    const hissBuffer  = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const hissData    = hissBuffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) {
      hissData[i] = (Math.random() * 2 - 1) * 0.03
    }
    const hissSource = ctx.createBufferSource()
    hissSource.buffer = hissBuffer
    hissSource.loop   = true

    const hpf = ctx.createBiquadFilter()
    hpf.type            = 'highpass'
    hpf.frequency.value = 3000

    const hissGain = ctx.createGain()
    hissGain.gain.value = 0.4

    hissSource.connect(hpf)
    hpf.connect(hissGain)
    hissGain.connect(masterGain)
    hissSource.start()

    // ── Occasional crackle pops ──────────────────────────────────
    const scheduleCrackle = () => {
      if (!audioCtxRef.current) return
      const when    = ctx.currentTime + Math.random() * 3 + 0.5
      const popGain = ctx.createGain()
      popGain.gain.setValueAtTime(0, when)
      popGain.gain.linearRampToValueAtTime(0.15 + Math.random() * 0.2, when + 0.01)
      popGain.gain.exponentialRampToValueAtTime(0.001, when + 0.08)
      popGain.connect(masterGain)

      const popSrc = ctx.createBufferSource()
      const popBuf = ctx.createBuffer(1, 512, ctx.sampleRate)
      const popData = popBuf.getChannelData(0)
      for (let i = 0; i < 512; i++) popData[i] = (Math.random() * 2 - 1)
      popSrc.buffer = popBuf
      popSrc.connect(popGain)
      popSrc.start(when)
      popSrc.stop(when + 0.1)

      nodesRef.current.crackleTimer = setTimeout(scheduleCrackle, (Math.random() * 2500) + 800)
    }
    scheduleCrackle()

    nodesRef.current = { masterGain, noiseSource, hissSource }
  }

  const stopAmbience = () => {
    clearTimeout(nodesRef.current.crackleTimer)
    try {
      nodesRef.current.noiseSource?.stop()
      nodesRef.current.hissSource?.stop()
      audioCtxRef.current?.close()
    } catch {}
    audioCtxRef.current = null
  }

  const toggle = () => {
    if (playing) {
      stopAmbience()
      setPlaying(false)
    } else {
      startAmbience(volume)
      setPlaying(true)
    }
  }

  // Update volume live
  useEffect(() => {
    if (nodesRef.current.masterGain) {
      nodesRef.current.masterGain.gain.setTargetAtTime(
        volume, audioCtxRef.current.currentTime, 0.1
      )
    }
  }, [volume])

  // Cleanup on unmount
  useEffect(() => () => stopAmbience(), [])

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '0.6rem',
      padding: '0.5rem 0',
    }}>
      {/* Flame button */}
      <button
        onClick={toggle}
        title={playing ? 'Extinguish ambience' : 'Light the lamp'}
        style={{
          background: 'transparent',
          border: '1px solid var(--gold-dim)',
          color: playing ? 'var(--gold)' : 'var(--fog)',
          width: '2rem',
          height: '2rem',
          cursor: 'pointer',
          fontSize: '1rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'all 0.2s',
          flexShrink: 0,
        }}
      >
        {/* Animated flicker when on */}
        {playing ? (
          <motion.span
            animate={{ scale: [1, 1.15, 0.95, 1.1, 1], rotate: [-2, 2, -1, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            🕯️
          </motion.span>
        ) : '🕯️'}
      </button>

      {/* Volume slider — only visible when playing */}
      {playing && (
        <motion.input
          initial={{ opacity: 0, width: 0 }}
          animate={{ opacity: 1, width: '80px' }}
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={volume}
          onChange={e => setVolume(parseFloat(e.target.value))}
          style={{ accentColor: 'var(--gold)', cursor: 'pointer' }}
        />
      )}

      <span style={{
        fontSize: '0.62rem',
        color: playing ? 'var(--gold)' : 'var(--fog)',
        fontFamily: 'var(--font-body)',
        fontStyle: 'italic',
        letterSpacing: '0.04em',
        transition: 'color 0.3s',
      }}>
        {playing ? 'Ambience on' : 'Lamp off'}
      </span>
    </div>
  )
}
