'use client'
import { useState } from 'react'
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

  function toggleCat(id: string) {
    setClosedCats(p => ({ ...p, [id]: !p[id] }))
  }

  function skillVisible(skill: SkillWithMeta): boolean {
    const levelMatch = activeLevel === 'all' || skill.levels.includes(activeLevel as SkillLevel)
    if (!searchQuery) return levelMatch
    return levelMatch && skill.name.toLowerCase().includes(searchQuery.toLowerCase())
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
        <span className="sb-brand-text">BE <span className="sb-brand-accent">Skill</span> Tree</span>
        <button className="sb-close-btn" onClick={onClose} aria-label="Close menu">×</button>
      </div>

      <div className="sb-search">
        <input
          type="text"
          className="sb-search-input"
          placeholder="Search skills…"
          autoComplete="off"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          onKeyDown={e => e.key === 'Escape' && setSearchQuery('')}
        />
        {searchQuery && (
          <button className="sb-search-clear visible" aria-label="Clear search" onClick={() => setSearchQuery('')}>×</button>
        )}
      </div>

      <nav className="sb-nav">
        {cats.map((cat, ci) => {
          const catSkills = allSkills.filter(s => s.catId === cat.id)
          const anyVisible = catSkills.some(s => skillVisible(s))
          if (searchQuery && !anyVisible) return null
          const isClosed = closedCats[cat.id] ?? false
          return (
            <div key={cat.id} className={`sb-cat${isClosed ? ' closed' : ''}`} id={`sbcat-${cat.id}`}>
              <div className="sb-cat-header" onClick={() => toggleCat(cat.id)}>
                <span className="sb-cat-num">{String(ci + 1).padStart(2, '0')}</span>
                <span className="sb-cat-icon">{cat.icon}</span>
                <span className="sb-cat-name">{cat.title}</span>
                <span className="sb-cat-count">{cat.skills.length}</span>
                <svg className="sb-cat-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </div>
              <div className="sb-skills">
                {cat.skills.map((skill, si) => {
                  const sw = allSkills.find(s => s.id === skill.id)!
                  const isLast = si === cat.skills.length - 1
                  const isActive = skill.id === currentSkillId
                  const isDimmed = !skillVisible(sw)
                  const laLevel = laMap[skill.id]
                  const fc = fcMap[skill.id]
                  const fcKnown = fc ? fc.known.length : 0
                  const fcTotal = fc ? fc.known.length + fc.review.length : 0
                  return (
                    <Link
                      key={skill.id}
                      href={`/skill/${skill.id}`}
                      className={`sb-skill${isActive ? ' active' : ''}${isDimmed ? ' dimmed' : ''}`}
                      data-skill-id={skill.id}
                      onClick={onClose}
                    >
                      <span className="sb-skill-tree">{isLast ? '└─' : '├─'}</span>
                      <span className="sb-skill-name">{skill.name}</span>
                      {(laLevel || fcTotal > 0) && (
                        <span className="sb-skill-indicators">
                          {laLevel && <span className={`sb-level-dot ${laLevel}`} />}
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
    </>
  )
}
