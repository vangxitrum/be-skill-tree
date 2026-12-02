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
    <article className="skill-view" id="skill-view">
      <div className="sv-record">FIELD NOTE {String(skill.moduleIndex).padStart(2, '0')}.{String(skill.topicIndex).padStart(2, '0')}</div>
      <div className="sv-eyebrow"><span className="sv-dot" />Module {String(skill.moduleIndex).padStart(2, '0')} · {skill.catIcon} {skill.catTitle}</div>
      <h1 className="sv-title">{skill.name}</h1>
      <p className="sv-desc">{skill.desc}</p>

      <div className="sv-meta-strip" aria-label="Topic overview">
        <div className="sv-meta-item"><strong>{skill.readingMinutes}</strong><span>min read</span></div>
        <div className="sv-meta-item"><strong>{skill.conceptCount}</strong><span>concepts</span></div>
        <div className="sv-meta-item"><strong>{skill.practiceCount}</strong><span>practice notes</span></div>
        <div className="sv-meta-item"><strong>{skill.questionCount}</strong><span>interview prompts</span></div>
      </div>

      <div className="sv-path-row">
        <span className="sv-path-label">Read first</span>
        {skill.prerequisites.length ? skill.prerequisites.map(topic => (
          <Link key={topic.id} href={`/skill/${topic.id}`} className="sv-path-link">{topic.name}</Link>
        )) : <span className="sv-path-empty">No prerequisites. Start here.</span>}
      </div>

      <nav className="sv-page-nav" aria-label="On this page">
        <span>On this page</span>
        <a href="#outcomes">Outcomes</a>
        <a href="#competencies">Competencies</a>
        <a href="#production">Production</a>
        {skill.bestPractices?.length ? <a href="#field-rules">Field rules</a> : null}
        {skill.examples?.length ? <a href="#practice">Practice</a> : null}
        {iqData ? <a href="#interview">Interview</a> : null}
        <a href="#references">References</a>
      </nav>

      <div className="sv-actions">
        <button className="sv-action-btn sv-action-primary" onClick={onFlashcard}><span>Review cards</span><small>{totalCards} prompts</small></button>
        <button className="sv-action-btn" onClick={onLevelCheck}><span>Check my level</span><small>5 minute assessment</small></button>
      </div>

      <section className="sv-outcomes" id="outcomes">
        <div className="sv-section-kicker">Learning brief</div>
        <h2>After this field note</h2>
        <div className="sv-outcome-grid">
          {skill.outcomes.map((outcome, index) => (
            <div className="sv-outcome" key={outcome}><span>0{index + 1}</span><p>{outcome}</p></div>
          ))}
        </div>
      </section>

      <section className="sv-production" id="production">
        <div className="sv-section-kicker">Production dossier</div>
        <h2 className="sv-section-title">Where this gets real</h2>
        <div className="sv-scenario">
          <span>Scenario</span>
          <p>{skill.productionScenario}</p>
        </div>
        <div className="sv-production-grid">
          <div className="sv-failures">
            <h3>Failure modes</h3>
            <ol>
              {skill.failureModes.map((failure, index) => (
                <li key={failure}><span>{String(index + 1).padStart(2, '0')}</span><p>{failure}</p></li>
              ))}
            </ol>
          </div>
          <div className="sv-checklist">
            <h3>Ship checklist</h3>
            <ul>
              {skill.checklist.map(item => <li key={item}>{item}</li>)}
            </ul>
          </div>
        </div>
      </section>

      {skill.insight && (
        <div className="sv-insight">
          <div className="sv-insight-label">Core insight</div>
          <div className="sv-insight-text">{skill.insight}</div>
        </div>
      )}

      <section className="sv-level-block" id="competencies">
        <div className="sv-section-kicker">Competency map</div>
        <h2 className="sv-section-title">What good looks like at each level</h2>
        <div className="sv-levels">
          {(['junior', 'middle', 'senior'] as SkillLevel[]).map(lvl => {
          const items = skill[lvl] ?? []
          const meta = LEVEL_META[lvl]
          const isOpen = activeLevel === 'all' || activeLevel === lvl
          const isDim = activeLevel !== 'all' && activeLevel !== lvl
          const collapsed = collapsedLevels[lvl] ?? !isOpen
          return (
            <div key={lvl} className={`level-section ${lvl} ${collapsed ? 'collapsed' : ''}`} style={isDim ? { opacity: 0.4 } : {}}>
              <button className={`ls-header ${lvl}`} onClick={() => setCollapsedLevels(p => ({ ...p, [lvl]: !collapsed }))} aria-expanded={!collapsed}>
                <span className="ls-dot" />
                <span className="ls-label">{meta.label}</span>
                <span className="ls-sublabel">{meta.sublabel}</span>
                <span className="ls-count">{items.length} skills</span>
                <svg className="ls-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>
              <div className="ls-body">
                {items.length
                  ? <ul className="ls-list">{items.map((item, i) => <li key={i} dangerouslySetInnerHTML={{ __html: item }} />)}</ul>
                  : <p className="ls-empty">Not typically required at this level.</p>}
              </div>
            </div>
          )
          })}
        </div>
      </section>

      {skill.bestPractices?.length && (
        <section id="field-rules">
          <div className="sv-section-kicker">Field rules</div>
          <h2 className="sv-bp-title">Patterns worth carrying forward</h2>
          <div className="sv-bp-grid">
            {skill.bestPractices.map((bp, i) => (
              <div key={i} className={`bp-item ${bp.type}`}>
                <span className={`bp-icon ${bp.type}`}>{bp.type === 'do' ? '✓ DO' : bp.type === 'dont' ? "✗ DON'T" : '⚠ WATCH OUT'}</span>
                <span dangerouslySetInnerHTML={{ __html: bp.text }} />
              </div>
            ))}
          </div>
        </section>
      )}

      {skill.examples?.length && (
        <section id="practice">
          <div className="sv-section-kicker">Workbench</div>
          <h2 className="sv-examples-title">See it in practice</h2>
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
        </section>
      )}

      {iqData && (() => {
        const totalQs = IQ_LEVELS.reduce((n, l) => n + (iqData[l.key]?.length ?? 0), 0)
        return (
          <div className="sv-interview" id="interview">
            <div className="sv-section-kicker">Interview room</div>
            <div className={`sv-interview-block ${interviewOpen ? '' : 'collapsed'}`}>
              <button className="sv-interview-header" onClick={() => setInterviewOpen(o => !o)} aria-expanded={interviewOpen}>
                <span className="sv-interview-label">Interview Questions</span>
                <span className="sv-interview-count">{totalQs} questions</span>
                <svg className="sv-interview-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9" /></svg>
              </button>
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

      <section className="sv-references" id="references">
        <div className="sv-section-kicker">Source desk</div>
        <h2 className="sv-section-title">Go deeper at the source</h2>
        <div className="sv-reference-list">
          {skill.references.map((reference, index) => (
            <a href={reference.url} target="_blank" rel="noreferrer" key={reference.url}>
              <span>{String(index + 1).padStart(2, '0')}</span>
              <strong>{reference.title}</strong>
              <small>Primary reference ↗</small>
            </a>
          ))}
        </div>
      </section>

      <div className="sv-thumbsup">
        <span className="sv-thumbsup-count" id="sv-thumbsup-count">{thumbsCount}</span>
        <span className="sv-thumbsup-label"> people found this useful</span>
        <button
          className={`sv-thumbsup-btn${liked ? ' liked' : ''}`}
          onClick={handleThumbsUp}
          aria-pressed={liked}
          title={user ? '' : 'Sign in to recommend'}
        >👍 Helpful</button>
      </div>

      <div className="sv-feedback-wrap">
        <div className={`sv-feedback-block${feedbackOpen ? '' : ' collapsed'}`}>
          <button className="sv-feedback-header" onClick={() => setFeedbackOpen(o => !o)} aria-expanded={feedbackOpen}>
            <span className="sv-feedback-label-text">Feedback</span>
            <span className="sv-feedback-avg">{feedbackAvg}</span>
            <svg className="sv-feedback-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9" /></svg>
          </button>
          <div className="sv-feedback-body">
            <div className="sv-stars-row">
              <span className="sv-stars-prompt">Your rating:</span>
              <div className="sv-stars">
                {[1,2,3,4,5].map(n => (
                  <button key={n} className={`sv-star${n <= selectedStars ? ' filled' : ''}`} onClick={() => user ? setSelectedStars(n) : openAuthModal()} aria-label={`Rate ${n} out of 5`}>
                    {n <= selectedStars ? '★' : '☆'}
                  </button>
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

      <aside className="sv-related" aria-label="Related topics">
        <span className="sv-related-label">Continue this module</span>
        <div>
          {skill.relatedTopics.map(topic => <Link href={`/skill/${topic.id}`} key={topic.id}>{topic.name}<span>→</span></Link>)}
        </div>
      </aside>

      <div className="sv-bottom-nav">
        {prev
          ? <Link href={`/skill/${prev.id}`} className="sv-nav-btn"><span className="sv-nav-direction">← Previous</span><span className="sv-nav-name">{prev.name}</span></Link>
          : <span className="sv-nav-btn disabled"><span className="sv-nav-direction">← Previous</span><span className="sv-nav-name">—</span></span>}
        <span className="sv-pos">{currentIdx + 1} of {ALL_SKILLS.length}</span>
        {next
          ? <Link href={`/skill/${next.id}`} className="sv-nav-btn next"><span className="sv-nav-direction">Next →</span><span className="sv-nav-name">{next.name}</span></Link>
          : <span className="sv-nav-btn next disabled"><span className="sv-nav-direction">Next →</span><span className="sv-nav-name">—</span></span>}
      </div>
    </article>
  )
}
