'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import type { SkillWithMeta, Level, SkillLevel } from '../lib/types'
import { ALL_SKILLS, INTERVIEWS } from '../lib/data'
import { useAuth } from './AuthProvider'
import { createClient } from '../lib/supabase'
import Giscus from './Giscus'

const LEVEL_META: Record<SkillLevel, { label: string; sublabel: string }> = {
  junior: { label: 'Junior', sublabel: '0 – 2 years' },
  middle: { label: 'Middle', sublabel: '2 – 5 years' },
  senior: { label: 'Senior', sublabel: '5+ years' },
}

interface Props {
  skill: SkillWithMeta
  activeLevel: Level
  onFlashcard: () => void
  onLevelCheck: () => void
}

export default function SkillView({ skill, activeLevel, onFlashcard, onLevelCheck }: Props) {
  const { user, openAuthModal } = useAuth()
  const supabase = createClient()
  const currentIdx = ALL_SKILLS.findIndex(s => s.id === skill.id)
  const prev = currentIdx > 0 ? ALL_SKILLS[currentIdx - 1] : null
  const next = currentIdx < ALL_SKILLS.length - 1 ? ALL_SKILLS[currentIdx + 1] : null
  const totalCards = (['junior', 'middle', 'senior'] as SkillLevel[])
    .reduce((n, l) => n + (skill[l]?.length ?? 0), 0)

  const [thumbsCount, setThumbsCount] = useState(0)
  const [liked, setLiked] = useState(false)
  const [feedbackAvg, setFeedbackAvg] = useState<string>('No ratings yet')
  const [selectedStars, setSelectedStars] = useState(0)
  const [suggestion, setSuggestion] = useState('')
  const [feedbackMsg, setFeedbackMsg] = useState('')
  const [feedbackOpen, setFeedbackOpen] = useState(false)
  const [interviewOpen, setInterviewOpen] = useState(false)
  const [collapsedLevels, setCollapsedLevels] = useState<Record<string, boolean>>({})

  useEffect(() => {
    setSelectedStars(0)
    setSuggestion('')
    setFeedbackMsg('')
    setFeedbackOpen(false)
    setInterviewOpen(false)
    setCollapsedLevels({})

    supabase.from('thumbs_up').select('uid').eq('skill_id', skill.id).then(({ data }) => {
      const rows = data ?? []
      setThumbsCount(rows.length)
      setLiked(!!user && rows.some(r => r.uid === user.id))
    })
    supabase.from('feedback').select('stars').eq('skill_id', skill.id).then(({ data }) => {
      const rows = data ?? []
      if (!rows.length) { setFeedbackAvg('No ratings yet'); return }
      const avg = rows.reduce((s, r) => s + r.stars, 0) / rows.length
      const stars = '★'.repeat(Math.round(avg)) + '☆'.repeat(5 - Math.round(avg))
      setFeedbackAvg(`${stars} ${avg.toFixed(1)} (${rows.length} rating${rows.length === 1 ? '' : 's'})`)
    })
    if (user) {
      supabase.from('feedback').select('stars, suggestion').eq('skill_id', skill.id).eq('uid', user.id).maybeSingle()
        .then(({ data }) => {
          if (data) { setSelectedStars(data.stars); setSuggestion(data.suggestion ?? '') }
        })
    }
  }, [skill.id, user]) // eslint-disable-line react-hooks/exhaustive-deps

  async function handleThumbsUp() {
    if (!user) { openAuthModal(); return }
    if (liked) {
      await supabase.from('thumbs_up').delete().eq('skill_id', skill.id).eq('uid', user.id)
    } else {
      await supabase.from('thumbs_up').insert({ skill_id: skill.id, uid: user.id })
    }
    const { data } = await supabase.from('thumbs_up').select('uid').eq('skill_id', skill.id)
    const rows = data ?? []
    setThumbsCount(rows.length)
    setLiked(rows.some(r => r.uid === user.id))
  }

  async function handleFeedbackSubmit() {
    if (!user) { openAuthModal(); return }
    if (!selectedStars) { setFeedbackMsg('Please select a star rating.'); return }
    const meta = user.user_metadata ?? {}
    const name = (meta.full_name as string) || (meta.user_name as string) || user.email || 'Anonymous'
    const { error } = await supabase.from('feedback').upsert(
      { skill_id: skill.id, uid: user.id, display_name: name, stars: selectedStars, suggestion },
      { onConflict: 'skill_id,uid' }
    )
    if (error) { setFeedbackMsg('Error: ' + error.message); return }
    setFeedbackMsg('Thank you for your feedback!')
    const { data } = await supabase.from('feedback').select('stars').eq('skill_id', skill.id)
    const rows = data ?? []
    const avg = rows.reduce((s, r) => s + r.stars, 0) / rows.length
    const stars = '★'.repeat(Math.round(avg)) + '☆'.repeat(5 - Math.round(avg))
    setFeedbackAvg(`${stars} ${avg.toFixed(1)} (${rows.length} rating${rows.length === 1 ? '' : 's'})`)
  }

  const iqData = INTERVIEWS?.[skill.id] ?? null
  const IQ_LEVELS: { key: SkillLevel; label: string; sub: string }[] = [
    { key: 'junior', label: 'Junior', sub: '0 – 2 yrs' },
    { key: 'middle', label: 'Middle', sub: '2 – 5 yrs' },
    { key: 'senior', label: 'Senior', sub: '5+ yrs' },
  ]

  return (
    <div className="skill-view" id="skill-view">
      <div className="sv-eyebrow"><span className="sv-dot" />{skill.catIcon} {skill.catTitle}</div>
      <h1 className="sv-title">{skill.name}</h1>
      <p className="sv-desc">{skill.desc}</p>

      <div className="sv-actions">
        <button className="sv-action-btn" onClick={onFlashcard}>📇 Flashcard ({totalCards})</button>
        <button className="sv-action-btn" onClick={onLevelCheck}>🎯 Check my level</button>
      </div>

      {skill.insight && (
        <div className="sv-insight">
          <div className="sv-insight-label">Core insight</div>
          <div className="sv-insight-text">{skill.insight}</div>
        </div>
      )}

      <div className="sv-levels">
        {(['junior', 'middle', 'senior'] as SkillLevel[]).map(lvl => {
          const items = skill[lvl] ?? []
          const meta = LEVEL_META[lvl]
          const isOpen = activeLevel === 'all' || activeLevel === lvl
          const isDim = activeLevel !== 'all' && activeLevel !== lvl
          const collapsed = collapsedLevels[lvl] ?? !isOpen
          return (
            <div key={lvl} className={`level-section ${lvl} ${collapsed ? 'collapsed' : ''}`} style={isDim ? { opacity: 0.4 } : {}}>
              <div className={`ls-header ${lvl}`} onClick={() => setCollapsedLevels(p => ({ ...p, [lvl]: !collapsed }))}>
                <span className="ls-dot" />
                <span className="ls-label">{meta.label}</span>
                <span className="ls-sublabel">{meta.sublabel}</span>
                <span className="ls-count">{items.length} skills</span>
                <svg className="ls-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </div>
              <div className="ls-body">
                {items.length
                  ? <ul className="ls-list">{items.map((item, i) => <li key={i} dangerouslySetInnerHTML={{ __html: item }} />)}</ul>
                  : <p className="ls-empty">Not typically required at this level.</p>}
              </div>
            </div>
          )
        })}
      </div>

      {skill.bestPractices?.length && (
        <>
          <div className="sv-bp-title">Best Practices</div>
          <div className="sv-bp-grid">
            {skill.bestPractices.map((bp, i) => (
              <div key={i} className={`bp-item ${bp.type}`}>
                <span className={`bp-icon ${bp.type}`}>{bp.type === 'do' ? '✓ DO' : bp.type === 'dont' ? "✗ DON'T" : '⚠ WATCH OUT'}</span>
                <span dangerouslySetInnerHTML={{ __html: bp.text }} />
              </div>
            ))}
          </div>
        </>
      )}

      {skill.examples?.length && (
        <>
          <div className="sv-examples-title">In Practice</div>
          <div className="sv-examples">
            {skill.examples.map((ex, i) => (
              <div key={i} className="example-block">
                <div className="example-header">
                  <div className="example-dots"><span /><span /><span /></div>
                  <span className="example-title">{ex.title}</span>
                  <span className="example-lang">{ex.lang}</span>
                </div>
                <div className="example-code" dangerouslySetInnerHTML={{ __html: ex.code }} />
                {ex.note && <div className="example-note">{ex.note}</div>}
              </div>
            ))}
          </div>
        </>
      )}

      {iqData && (() => {
        const totalQs = IQ_LEVELS.reduce((n, l) => n + (iqData[l.key]?.length ?? 0), 0)
        return (
          <div className="sv-interview">
            <div className={`sv-interview-block ${interviewOpen ? '' : 'collapsed'}`}>
              <div className="sv-interview-header" onClick={() => setInterviewOpen(o => !o)}>
                <span className="sv-interview-label">Interview Questions</span>
                <span className="sv-interview-count">{totalQs} questions</span>
                <svg className="sv-interview-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9" /></svg>
              </div>
              <div className="sv-interview-body">
                {IQ_LEVELS.map(lv => {
                  const qs = iqData[lv.key] ?? []
                  const isDimmed = activeLevel !== 'all' && activeLevel !== lv.key
                  return (
                    <div key={lv.key} className={`sv-iq-level ${lv.key} collapsed${isDimmed ? ' dimmed' : ''}`}>
                      <div className="sv-iq-level-header" onClick={e => (e.currentTarget.closest('.sv-iq-level') as HTMLElement)?.classList.toggle('collapsed')}>
                        <span className="sv-iq-dot" />
                        <span className="sv-iq-level-label">{lv.label}</span>
                        <span className="sv-iq-sublabel">{lv.sub}</span>
                        <span className="sv-iq-count">{qs.length} q</span>
                        <svg className="sv-iq-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9" /></svg>
                      </div>
                      <div className="sv-iq-list-wrap">
                        {qs.length
                          ? <ul className="sv-interview-list">
                              {qs.map((item, i) => {
                                const text = typeof item === 'string' ? item : item.q
                                const hint = typeof item === 'object' ? item.hint : undefined
                                return <li key={i}>{text}{hint && <span className="sv-iq-hint">{hint}</span>}</li>
                              })}
                            </ul>
                          : <p className="sv-iq-empty">No questions at this level.</p>}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )
      })()}

      <div className="sv-thumbsup">
        <span className="sv-thumbsup-count" id="sv-thumbsup-count">{thumbsCount}</span>
        <span className="sv-thumbsup-label"> people found this useful</span>
        <button
          className={`sv-thumbsup-btn${liked ? ' liked' : ''}`}
          onClick={handleThumbsUp}
          disabled={!user}
          title={user ? '' : 'Sign in to recommend'}
        >👍 Helpful</button>
      </div>

      <div className="sv-feedback-wrap">
        <div className={`sv-feedback-block${feedbackOpen ? '' : ' collapsed'}`}>
          <div className="sv-feedback-header" onClick={() => setFeedbackOpen(o => !o)}>
            <span className="sv-feedback-label-text">Feedback</span>
            <span className="sv-feedback-avg">{feedbackAvg}</span>
            <svg className="sv-feedback-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9" /></svg>
          </div>
          <div className="sv-feedback-body">
            <div className="sv-stars-row">
              <span className="sv-stars-prompt">Your rating:</span>
              <div className="sv-stars">
                {[1,2,3,4,5].map(n => (
                  <span key={n} className={`sv-star${n <= selectedStars ? ' filled' : ''}`} onClick={() => user ? setSelectedStars(n) : openAuthModal()}>
                    {n <= selectedStars ? '★' : '☆'}
                  </span>
                ))}
              </div>
            </div>
            <textarea className="sv-suggestion" placeholder="Suggest an improvement (optional)" rows={3} value={suggestion} onChange={e => setSuggestion(e.target.value)} />
            <button className="sv-feedback-submit-btn" onClick={handleFeedbackSubmit}>Submit feedback</button>
            <p className="sv-feedback-msg">{feedbackMsg}</p>
          </div>
        </div>
      </div>

      <div className="sv-comments-wrap">
        <div className="sv-comments-header">Discussion</div>
        <Giscus skillId={skill.id} />
      </div>

      <div className="sv-bottom-nav">
        {prev
          ? <Link href={`/skill/${prev.id}`} className="sv-nav-btn"><span className="sv-nav-direction">← Previous</span><span className="sv-nav-name">{prev.name}</span></Link>
          : <span className="sv-nav-btn disabled"><span className="sv-nav-direction">← Previous</span><span className="sv-nav-name">—</span></span>}
        <span className="sv-pos">{currentIdx + 1} of {ALL_SKILLS.length}</span>
        {next
          ? <Link href={`/skill/${next.id}`} className="sv-nav-btn next"><span className="sv-nav-direction">Next →</span><span className="sv-nav-name">{next.name}</span></Link>
          : <span className="sv-nav-btn next disabled"><span className="sv-nav-direction">Next →</span><span className="sv-nav-name">—</span></span>}
      </div>
    </div>
  )
}
