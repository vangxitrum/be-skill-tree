'use client'
import { useState } from 'react'
import type { SkillWithMeta, SkillLevel, LevelAssessmentData } from '../lib/types'
import { ALL_SKILLS, INTERVIEWS } from '../lib/data'
import { useAuth } from './AuthProvider'
import { createClient } from '../lib/supabase'
import { saveLevelAssessment } from '../lib/progress-store'

interface Question { q: string; hint: string | null; level: SkillLevel }
type QuizResults = Record<SkillLevel, { correct: number; total: number }>

interface Props {
  skillId: string
  onClose: () => void
  onProgressUpdate: () => Promise<void>
}

export default function LevelCheckMode({ skillId, onClose, onProgressUpdate }: Props) {
  const { user } = useAuth()
  const supabase = createClient()
  const skill = ALL_SKILLS.find(s => s.id === skillId)!
  const iq = INTERVIEWS?.[skillId] ?? {}

  const questions: Question[] = (['junior', 'middle', 'senior'] as SkillLevel[]).flatMap(lvl =>
    (iq[lvl] ?? []).map(item => ({
      q: typeof item === 'string' ? item : item.q,
      hint: typeof item === 'object' ? (item.hint ?? null) : null,
      level: lvl,
    }))
  )

  const [phase, setPhase] = useState<'quiz' | 'checklist' | 'result'>(questions.length ? 'quiz' : 'checklist')
  const [currentQ, setCurrentQ] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [quizResults, setQuizResults] = useState<QuizResults>({ junior: { correct: 0, total: 0 }, middle: { correct: 0, total: 0 }, senior: { correct: 0, total: 0 } })
  const [checklist, setChecklist] = useState<Record<SkillLevel, boolean[]>>({
    junior: (skill.junior ?? []).map(() => false),
    middle: (skill.middle ?? []).map(() => false),
    senior: (skill.senior ?? []).map(() => false),
  })
  const [resultLevel, setResultLevel] = useState<SkillLevel>('junior')

  function initChecklist(qr: QuizResults): Record<SkillLevel, boolean[]> {
    return {
      junior: (skill.junior ?? []).map(() => qr.junior.total > 0 && (qr.junior.correct / qr.junior.total) >= 0.7),
      middle: (skill.middle ?? []).map(() => qr.middle.total > 0 && (qr.middle.correct / qr.middle.total) >= 0.7),
      senior: (skill.senior ?? []).map(() => qr.senior.total > 0 && (qr.senior.correct / qr.senior.total) >= 0.7),
    }
  }

  function markQuestion(correct: boolean) {
    const q = questions[currentQ]
    const newQr = { ...quizResults, [q.level]: { correct: quizResults[q.level].correct + (correct ? 1 : 0), total: quizResults[q.level].total + 1 } }
    setQuizResults(newQr)
    const nextIdx = currentQ + 1
    if (nextIdx >= questions.length) {
      setChecklist(initChecklist(newQr))
      setPhase('checklist')
    } else {
      setCurrentQ(nextIdx)
      setRevealed(false)
    }
  }

  async function computeResult() {
    const checklistData: Record<SkillLevel, number[]> = { junior: [], middle: [], senior: [] }
    let resultLvl: SkillLevel = 'junior'
    let allSolid = true
    ;(['junior', 'middle', 'senior'] as SkillLevel[]).forEach(lvl => {
      const bullets = skill[lvl] ?? []
      if (!bullets.length) return
      const checked = checklist[lvl].filter(Boolean).length
      const pct = Math.round((checked / bullets.length) * 100)
      checklistData[lvl] = checklist[lvl].reduce<number[]>((acc, v, i) => { if (v) acc.push(i); return acc }, [])
      if (pct >= 70 && allSolid) { resultLvl = lvl } else { allSolid = false }
    })
    setResultLevel(resultLvl)
    const assessment: LevelAssessmentData = { level: resultLvl, quiz: quizResults, checklist: checklistData }
    await saveLevelAssessment(supabase, user?.id ?? null, skillId, assessment)
    await onProgressUpdate()
    setPhase('result')
  }

  if (phase === 'quiz') {
    const q = questions[currentQ]
    const lvlLabel = q.level.charAt(0).toUpperCase() + q.level.slice(1)
    const total = questions.length
    return (
      <div className="lc-body">
        <div className="fc-header">
          <button className="fc-back-btn" onClick={onClose}>← Back to skill</button>
          <span className="fc-title">{skill.name} — Level Check</span>
          <span className="lc-step">Step 1 of 2: Quiz</span>
        </div>
        <div className="lc-progress-bar"><div className="lc-progress-fill" style={{ width: `${(currentQ / total) * 100}%` }} /></div>
        <div className="lc-q-meta">Question {currentQ + 1} of {total} · {lvlLabel}</div>
        <div className="lc-card">
          <div className="lc-q-text">{q.q}</div>
          {!revealed && <button className="fc-reveal-btn" onClick={() => setRevealed(true)}>Reveal answer</button>}
          {revealed && q.hint && <div className="lc-hint">{q.hint}</div>}
        </div>
        {revealed && (
          <div className="lc-mark-actions" style={{ display: 'flex' }}>
            <button className="fc-btn fc-btn-review" onClick={() => markQuestion(false)}>✗ Didn&apos;t know</button>
            <button className="fc-btn fc-btn-known" onClick={() => markQuestion(true)}>✓ Knew it</button>
          </div>
        )}
      </div>
    )
  }

  if (phase === 'checklist') {
    const lvlLabelMap: Record<SkillLevel, string> = { junior: 'Junior', middle: 'Middle', senior: 'Senior' }
    return (
      <div className="lc-body">
        <div className="fc-header">
          <button className="fc-back-btn" onClick={onClose}>← Back to skill</button>
          <span className="fc-title">{skill.name} — Level Check</span>
          <span className="lc-step">Step 2 of 2: Self-assessment</span>
        </div>
        <p className="lc-checklist-intro">Check the bullets you feel confident about:</p>
        {(['junior', 'middle', 'senior'] as SkillLevel[]).map(lvl => {
          const bullets = skill[lvl] ?? []
          if (!bullets.length) return null
          return (
            <div key={lvl} className="lc-level-group">
              <div className={`lc-level-label ${lvl}`}>{lvlLabelMap[lvl]}</div>
              {bullets.map((bullet, i) => {
                const div = document.createElement('div')
                div.innerHTML = bullet
                const text = div.textContent?.trim() ?? ''
                return (
                  <label key={i} className="lc-checkbox-label">
                    <input
                      type="checkbox"
                      className="lc-cb"
                      data-level={lvl}
                      checked={checklist[lvl][i] ?? false}
                      onChange={e => {
                        const next = [...checklist[lvl]]
                        next[i] = e.target.checked
                        setChecklist(p => ({ ...p, [lvl]: next }))
                      }}
                    />
                    <span>{text}</span>
                  </label>
                )
              })}
            </div>
          )
        })}
        <button className="lc-result-btn" onClick={computeResult}>See my result →</button>
      </div>
    )
  }

  const lvlCapital = resultLevel.charAt(0).toUpperCase() + resultLevel.slice(1)
  return (
    <div className="lc-body">
      <div className="fc-header">
        <button className="fc-back-btn" onClick={onClose}>← Back to skill</button>
        <span className="fc-title">{skill.name} — Level Check Result</span>
      </div>
      <div className="lc-result">
        <div className="lc-result-level">Your level: <span className={`lc-result-badge ${resultLevel}`}>{lvlCapital}</span></div>
        <button className="fc-btn fc-btn-back" onClick={onClose}>Back to skill</button>
      </div>
    </div>
  )
}
