'use client'
import { useState, useMemo } from 'react'
import type { SkillLevel } from '../lib/types'
import { ALL_SKILLS, INTERVIEWS } from '../lib/data'

interface Question {
  q: string
  hint: string | null
  level: SkillLevel
  catTitle: string
}

function sample<T>(arr: T[], n: number): T[] {
  const shuffled = [...arr]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled.slice(0, Math.min(n, shuffled.length))
}

function buildPool(): Record<SkillLevel, Question[]> {
  const buckets: Record<SkillLevel, Question[]> = { junior: [], middle: [], senior: [] }
  ALL_SKILLS.forEach(skill => {
    const iq = INTERVIEWS?.[skill.id] ?? {}
    ;(['junior', 'middle', 'senior'] as SkillLevel[]).forEach(lvl => {
      ;(iq[lvl] ?? []).forEach(item => {
        buckets[lvl].push({
          q: typeof item === 'string' ? item : item.q,
          hint: typeof item === 'object' ? (item.hint ?? null) : null,
          level: lvl,
          catTitle: skill.catTitle,
        })
      })
    })
  })
  return buckets
}

interface Props { onClose: () => void }

export default function GlobalQuizMode({ onClose }: Props) {
  const questions = useMemo(() => {
    const buckets = buildPool()
    const pool = [...sample(buckets.junior, 8), ...sample(buckets.middle, 8), ...sample(buckets.senior, 4)]
    return sample(pool, pool.length)
  }, [])

  const [currentQ, setCurrentQ] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [done, setDone] = useState(false)

  if (!questions.length) {
    return (
      <div className="lc-body">
        <p className="lc-checklist-intro">No interview questions available yet.</p>
        <button className="fc-btn fc-btn-back" onClick={onClose}>Back</button>
      </div>
    )
  }

  if (done) {
    return (
      <div className="fc-summary">
        <div className="fc-summary-title">Quiz Complete</div>
        <div className="fc-summary-actions">
          <button className="fc-btn fc-btn-back" onClick={onClose}>Back to skill</button>
        </div>
      </div>
    )
  }

  const q = questions[currentQ]
  const total = questions.length
  const pct = (currentQ / total) * 100
  const lvlLabel = q.level.charAt(0).toUpperCase() + q.level.slice(1)

  function next() {
    if (currentQ + 1 >= total) { setDone(true) } else { setCurrentQ(c => c + 1); setRevealed(false) }
  }

  return (
    <div className="lc-body">
      <div className="fc-header">
        <button className="fc-back-btn" onClick={onClose}>← Exit quiz</button>
        <span className="fc-title">Level Quiz — {currentQ + 1} / {total}</span>
      </div>
      <div className="lc-progress-bar"><div className="lc-progress-fill" style={{ width: `${pct}%` }} /></div>
      <div className="lc-q-meta">{lvlLabel} · {q.catTitle}</div>
      <div className="lc-card">
        <div className="lc-q-text">{q.q}</div>
        {!revealed && <button className="fc-reveal-btn" onClick={() => setRevealed(true)}>Reveal answer</button>}
        {revealed && q.hint && <div className="lc-hint">{q.hint}</div>}
      </div>
      {revealed && (
        <div className="lc-mark-actions" style={{ display: 'flex' }}>
          <button className="fc-btn fc-btn-review" onClick={next}>Next question →</button>
        </div>
      )}
    </div>
  )
}
