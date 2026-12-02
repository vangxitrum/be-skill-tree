'use client'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import type { Category, SkillWithMeta, Level, FlashcardStates, SkillLevel } from '../lib/types'

interface Props {
  cats: Category[]
  allSkills: SkillWithMeta[]
  currentSkillId: string
  activeLevel: Level
  onClose: () => void
  fcMap: Record<string, FlashcardStates>
  laMap: Record<string, SkillLevel>
}

export default function Sidebar({ cats, allSkills, currentSkillId, activeLevel, onClose, fcMap, laMap }: Props) {
  const [closedCats, setClosedCats] = useState<Record<string, boolean>>({})
  const [searchQuery, setSearchQuery] = useState('')
  const searchRef = useRef<HTMLInputElement>(null)
  const currentSkill = allSkills.find(skill => skill.id === currentSkillId)
  const currentIndex = allSkills.findIndex(skill => skill.id === currentSkillId)

  useEffect(() => {
    function focusSearch(event: KeyboardEvent) {
      if (event.key !== '/' || event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return
      event.preventDefault()
      searchRef.current?.focus()
    }
    window.addEventListener('keydown', focusSearch)
    return () => window.removeEventListener('keydown', focusSearch)
  }, [])

  useEffect(() => {
    if (!currentSkill) return
    setClosedCats(previous => ({ ...previous, [currentSkill.catId]: false }))
    requestAnimationFrame(() => {
      document.querySelector<HTMLElement>('.sb-skill.active')?.scrollIntoView({ block: 'nearest' })
    })
  }, [currentSkillId, currentSkill?.catId])

  function toggleCat(id: string) {
    setClosedCats(p => ({ ...p, [id]: !p[id] }))
  }

  function skillVisible(skill: SkillWithMeta): boolean {
    const levelMatch = activeLevel === 'all' || skill.levels.includes(activeLevel as SkillLevel)
    if (!searchQuery) return levelMatch
    const query = searchQuery.trim().toLowerCase()
    const searchableText = `${skill.name} ${skill.desc} ${skill.catTitle}`.toLowerCase()
    return levelMatch && searchableText.includes(query)
  }

  const visibleCount = allSkills.filter(skillVisible).length
  const assessedCount = Object.keys(laMap).length
  const progress = currentIndex < 0 ? 0 : Math.round(((currentIndex + 1) / allSkills.length) * 100)

  function setAllCategories(closed: boolean) {
    setClosedCats(Object.fromEntries(cats.map(cat => [cat.id, closed])))
  }

  return (
    <>
      <div className="sb-brand">
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
          <line x1="10" y1="1" x2="10" y2="19" stroke="#cc785c" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="1" y1="10" x2="19" y2="10" stroke="#cc785c" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="3.22" y1="3.22" x2="16.78" y2="16.78" stroke="#cc785c" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="16.78" y1="3.22" x2="3.22" y2="16.78" stroke="#cc785c" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        <span className="sb-brand-text"><strong>Backend</strong><small>Field Manual</small></span>
        <button className="sb-close-btn" onClick={onClose} aria-label="Close menu">×</button>
      </div>

      <div className="sb-overview">
        <div><strong>{allSkills.length}</strong><span>topics</span></div>
        <div><strong>{cats.length}</strong><span>modules</span></div>
        <div><strong>{assessedCount}</strong><span>assessed</span></div>
      </div>

      <div className="sb-search">
        <svg className="sb-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
          <circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" />
        </svg>
        <input
          ref={searchRef}
          type="text"
          className="sb-search-input"
          placeholder="Find a topic"
          autoComplete="off"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          onKeyDown={e => e.key === 'Escape' && setSearchQuery('')}
        />
        {searchQuery && (
          <button className="sb-search-clear visible" aria-label="Clear search" onClick={() => setSearchQuery('')}>×</button>
        )}
        {!searchQuery && <kbd className="sb-search-key">/</kbd>}
      </div>

      <div className="sb-nav-label">
        <span>Curriculum</span>
        <span className="sb-nav-tools">
          <span>{visibleCount} topics</span>
          <button onClick={() => setAllCategories(false)} aria-label="Expand all modules">Expand</button>
          <button onClick={() => setAllCategories(true)} aria-label="Collapse all modules">Collapse</button>
        </span>
      </div>

      <nav className="sb-nav">
        {cats.map((cat, ci) => {
          const catSkills = allSkills.filter(s => s.catId === cat.id)
          const visibleSkills = catSkills.filter(skillVisible)
          if (!visibleSkills.length) return null
          const isCurrent = cat.id === currentSkill?.catId
          const isClosed = searchQuery ? false : (closedCats[cat.id] ?? !isCurrent)
          const catAssessed = catSkills.filter(skill => laMap[skill.id]).length
          return (
            <div key={cat.id} className={`sb-cat${isClosed ? ' closed' : ''}${isCurrent ? ' current' : ''}`} id={`sbcat-${cat.id}`}>
              <button className="sb-cat-header" onClick={() => toggleCat(cat.id)} aria-expanded={!isClosed}>
                <span className="sb-cat-num">{String(ci + 1).padStart(2, '0')}</span>
                <span className="sb-cat-icon">{cat.icon}</span>
                <span className="sb-cat-name">{cat.title}</span>
                <span className="sb-cat-count" title={`${catAssessed} of ${catSkills.length} assessed`}>{catAssessed}/{catSkills.length}</span>
                <svg className="sb-cat-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>
              <div className="sb-skills">
                {visibleSkills.map(sw => {
                  const skill = cat.skills.find(item => item.id === sw.id)!
                  const isActive = skill.id === currentSkillId
                  const laLevel = laMap[skill.id]
                  const fc = fcMap[skill.id]
                  const fcKnown = fc ? fc.known.length : 0
                  const fcTotal = fc ? fc.known.length + fc.review.length : 0
                  return (
                    <Link
                      key={skill.id}
                      href={`/skill/${skill.id}`}
                      className={`sb-skill${isActive ? ' active' : ''}`}
                      data-skill-id={skill.id}
                      onClick={onClose}
                      aria-current={isActive ? 'page' : undefined}
                    >
                      <span className="sb-skill-num">{String(sw.topicIndex).padStart(2, '0')}</span>
                      <span className="sb-skill-name">{skill.name}</span>
                      {(laLevel || fcTotal > 0) && (
                        <span className="sb-skill-indicators">
                          {laLevel && <span className={`sb-level-dot ${laLevel}`} title={`Assessed ${laLevel}`} />}
                          {fcTotal > 0 && <span className="sb-fc-progress">{fcKnown}/{fcTotal}</span>}
                        </span>
                      )}
                    </Link>
                  )
                })}
              </div>
            </div>
          )
        })}
        {searchQuery && !allSkills.some(s => skillVisible(s)) && (
          <p className="sb-no-results">No skills match &quot;{searchQuery}&quot;</p>
        )}
      </nav>

      <div className="sb-course-progress">
        <div className="sb-progress-copy">
          <span>Manual progress</span>
          <strong>{currentIndex + 1}<small> / {allSkills.length}</small></strong>
        </div>
        <div className="sb-progress-track"><span style={{ width: `${progress}%` }} /></div>
        <span className="sb-current-topic">{currentSkill?.name}</span>
      </div>
    </>
  )
}
