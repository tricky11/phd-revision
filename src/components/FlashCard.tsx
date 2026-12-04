import { useEffect, useRef, useState } from 'react'
import type { Card } from '../types'
import { Rich } from './Rich'

export type CardGrade = 1 | 2 | 3 | 4
const LABELS = ['Again', 'Hard', 'Good', 'Easy'] as const

/** Flip card: Space/click flips, then grade with 1-4 (Again/Hard/Good/Easy). */
export function FlashCard({ card, onGrade }: { card: Card; onGrade: (g: CardGrade) => void }) {
  const [flipped, setFlipped] = useState(false)
  const ref = useRef({ flipped, onGrade })
  ref.current = { flipped, onGrade }
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT') return
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === ' ' && t.tagName !== 'BUTTON') {
        e.preventDefault()
        setFlipped((f) => !f)
      } else if (['1', '2', '3', '4'].includes(e.key) && ref.current.flipped) {
        ref.current.onGrade(Number(e.key) as CardGrade)
      }
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [])
  return (
    <div className="flash">
      <button
        type="button"
        className="face card"
        aria-label={flipped ? 'Answer side. Press to show question' : 'Question side. Press to reveal answer'}
        onClick={() => setFlipped((f) => !f)}
      >
        <span className="muted small">{flipped ? 'Answer' : 'Question'}</span>
        <Rich md={flipped ? card.back : card.front} />
      </button>
      {flipped ? (
        <div className="row grades" role="group" aria-label="How well did you recall it?">
          {LABELS.map((l, i) => (
            <button key={l} type="button" className="btn" onClick={() => onGrade((i + 1) as CardGrade)}>
              {l} <span className="muted small">({i + 1})</span>
            </button>
          ))}
        </div>
      ) : (
        <p className="muted small">Tap the card or press Space to flip.</p>
      )}
    </div>
  )
}
