import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

// Splits HTML string into paragraphs, then words, animating each word in
// with a slight stagger — like ink appearing on parchment.

export default function TypewriterText({ html, speed = 18, onComplete }) {
  const [displayedWords, setDisplayedWords] = useState(0)
  const [allWords, setAllWords]             = useState([])
  const [done, setDone]                     = useState(false)
  const intervalRef = useRef(null)

  useEffect(() => {
    if (!html) return

    // Strip tags to get plain words for the animation
    // We'll render the full HTML once done, animating word-by-word as plain text
    const stripped = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
    const words = stripped.split(' ').filter(Boolean)

    setAllWords(words)
    setDisplayedWords(0)
    setDone(false)

    let count = 0
    intervalRef.current = setInterval(() => {
      count++
      setDisplayedWords(count)
      if (count >= words.length) {
        clearInterval(intervalRef.current)
        setDone(true)
        onComplete?.()
      }
    }, speed)

    return () => clearInterval(intervalRef.current)
  }, [html])

  const skipAnimation = () => {
    clearInterval(intervalRef.current)
    setDisplayedWords(allWords.length)
    setDone(true)
    onComplete?.()
  }

  if (!html) return null

  return (
    <div style={{ position: 'relative' }}>
      {done ? (
        // Once animation completes, render the real HTML (with formatting)
        <motion.div
          initial={{ opacity: 0.8 }}
          animate={{ opacity: 1 }}
          className="story-prose"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      ) : (
        // During animation, show plain words appearing one by one
        <div className="story-prose" style={{ cursor: 'pointer' }} onClick={skipAnimation}>
          <p>
            {allWords.slice(0, displayedWords).map((word, i) => (
              <span key={i}>
                {word}
                {i < displayedWords - 1 ? ' ' : ''}
                {/* The last word gets a subtle ink-cursor blink */}
                {i === displayedWords - 1 && (
                  <motion.span
                    animate={{ opacity: [1, 0, 1] }}
                    transition={{ duration: 0.8, repeat: Infinity }}
                    style={{
                      display: 'inline-block',
                      width: '2px',
                      height: '1em',
                      background: 'var(--ink)',
                      verticalAlign: 'middle',
                      marginLeft: '2px',
                      borderRadius: '1px',
                    }}
                  />
                )}
              </span>
            ))}
          </p>
          <p style={{
            marginTop: '0.75rem',
            fontSize: '0.65rem',
            color: 'var(--fog)',
            fontStyle: 'italic',
            letterSpacing: '0.05em',
          }}>
            Click to reveal all
          </p>
        </div>
      )}
    </div>
  )
}
