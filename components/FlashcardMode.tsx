'use client'
import { useState, useEffect } from 'react'
import type { SkillWithMeta, FlashcardStates, SkillLevel } from '../lib/types'
import { ALL_SKILLS } from '../lib/data'
import { useAuth } from './AuthProvider'
import { createClient } from '../lib/supabase'
import { loadFlashcardProgress, saveFlashcardProgress } from '../lib/progress-store'

interface Card {
  front: string
  back: string
  level: SkillLevel
  idx: number
}

function extractFront(html: string): string {
  const div = document.createElement('div')
  div.innerHTML = html
  const strong = div.querySelector('strong')
  if (strong) return strong.textContent?.trim() ?? ''
  const text = div.textContent?.trim() ?? ''
  return text.length > 80 ? text.substring(0, 80) + '…' : text
}

function buildCards(skill: SkillWithMeta): Card[] {
  const cards: Card[] = []
  ;(['junior', 'middle', 'senior'] as SkillLevel[]).forEach(lvl => {
    ;(skill[lvl] ?? []).forEach(bullet => {
      cards.push({ front: extractFront(bullet), back: bullet, level: lvl, idx: cards.length })
    })
  })
  return cards
}

interface Props {
  skillId: string
  onClose: () => void
  onProgressUpdate: () => Promise<void>
}

type ViewState = 'card-front' | 'card-back' | 'summary'

export default function FlashcardMode({ skillId, onClose, onProgressUpdate }: Props) {
  const { user } = useAuth()
  const supabase = createClient()
  const skill = ALL_SKILLS.find(s => s.id === skillId)!
  const allCards = buildCards(skill)

  const [queue, setQueue] = useState<Card[]>([])
  const [current, setCurrent] = useState(0)
  const [states, setStates] = useState<FlashcardStates>({ known: [], review: [] })
  const [view, setView] = useState<ViewState>('card-front')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    loadFlashcardProgress(supabase, user?.id ?? null, skillId)
      .then(saved => {
        const s = saved ?? { known: [], review: [] }
        setStates(s)
        setQueue(allCards.slice())
        setCurrent(0)
        setView('card-front')
        setLoading(false)
      })
      .catch(() => {
        setQueue(allCards.slice())
        setLoading(false)
      })
  }, [skillId]) // eslint-disable-line react-hooks/exhaustive-deps

  async function mark(status: 'known' | 'review') {
    const cardIdx = queue[current].idx
    const newStates: FlashcardStates = {
      known: [...states.known.filter(i => i !== cardIdx), ...(status === 'known' ? [cardIdx] : [])],
      review: [...states.review.filter(i => i !== cardIdx), ...(status === 'review' ? [cardIdx] : [])],
    }
    setStates(newStates)
    await saveFlashcardProgress(supabase, user?.id ?? null, skillId, newStates)
    await onProgressUpdate()
    const next = current + 1
    if (next >= queue.length) { setView('summary') } else { setCurrent(next); setView('card-front') }
  }

  if (loading || !queue.length) return null
  const card = queue[current]

  if (view === 'summary') {
    return (
      <div className="fc-summary">
        <div className="fc-summary-title">{skill.name} — Done</div>
        <div className="fc-summary-stats">
          <span className="fc-stat-known">✓ {states.known.length} known</span>
          <span className="fc-stat-review">✗ {states.review.length} need review</span>
        </div>
        <div className="fc-summary-actions">
          {states.review.length > 0 && (
            <button className="fc-btn fc-btn-retry" onClick={() => {
              const reviewQueue = allCards.filter(c => states.review.includes(c.idx))
              setQueue(reviewQueue)
              setCurrent(0)
              setView('card-front')
            }}>Review missed cards</button>
          )}
          <button className="fc-btn fc-btn-back" onClick={onClose}>Back to skill</button>
        </div>
      </div>
    )
  }

  const lvlLabel = card.level.charAt(0).toUpperCase() + card.level.slice(1)
  return (
    <div className="fc-body">
      <div className="fc-header">
        <button className="fc-back-btn" onClick={onClose}>← Back to skill</button>
        <span className="fc-title">{skill.name} — Flashcards ({allCards.length} cards)</span>
      </div>
      <div className="fc-card">
        {view === 'card-front' ? (
          <div className="fc-card-front">
            <div className="fc-card-text">{card.front}</div>
            <button className="fc-reveal-btn" onClick={() => setView('card-back')}>Reveal</button>
          </div>
        ) : (
          <div className="fc-card-back" style={{ display: 'flex' }}>
            <div className="fc-card-text" dangerouslySetInnerHTML={{ __html: card.back }} />
            <div className={`fc-card-level ${card.level}`}>{lvlLabel}</div>
          </div>
        )}
      </div>
      <div className="fc-progress">Card {current + 1} of {queue.length} · {lvlLabel}</div>
      {view === 'card-back' && (
        <div className="fc-actions">
          <button className="fc-btn fc-btn-review" onClick={() => mark('review')}>✗ Need review</button>
          <button className="fc-btn fc-btn-known" onClick={() => mark('known')}>✓ Know it</button>
        </div>
      )}
    </div>
  )
}
