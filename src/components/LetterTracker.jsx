import useGameStore from '../store/gameStore'

export default function LetterTracker() {
  const letters = useGameStore(s => s.letters)

  return (
    <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
      {['A', 'B', 'C'].map(letter => (
        <div
          key={letter}
          className={`evidence-tag ${letters.has(letter) ? 'found' : ''}`}
          title={letters.has(letter) ? `Letter ${letter} found` : `Letter ${letter} not yet found`}
        >
          {letter}
        </div>
      ))}
    </div>
  )
}
