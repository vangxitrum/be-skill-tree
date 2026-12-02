'use client'
import type { SkillWithMeta, Level, GlobalLevelData } from '../lib/types'
import { useAuth } from './AuthProvider'
import { createClient } from '../lib/supabase'

interface Props {
  skill: SkillWithMeta | undefined
  currentIdx: number
  total: number
  activeLevel: Level
  onLevelChange: (l: Level) => void
  onGlobalQuiz: () => void
  onHamburger: () => void
  sidebarOpen: boolean
  onNavigate: (delta: number) => void
  globalLevel: GlobalLevelData | null
}

const LEVELS: Level[] = ['all', 'junior', 'middle', 'senior']

export default function TopBar({
  skill, currentIdx, total, activeLevel, onLevelChange,
  onGlobalQuiz, onHamburger, sidebarOpen, onNavigate, globalLevel,
}: Props) {
  const { user, openAuthModal } = useAuth()
  const supabase = createClient()

  async function handleSignOut() {
    await supabase.auth.signOut()
  }

  const meta = user?.user_metadata ?? {}
  const name = (meta.full_name as string) || (meta.user_name as string) || user?.email || 'User'
  const initial = name.charAt(0).toUpperCase()

  return (
    <div className="topbar">
      <button
        className="topbar-hamburger"
        onClick={onHamburger}
        aria-label="Open menu"
        aria-expanded={sidebarOpen}
      >
        <span /><span /><span />
      </button>

      <div className="topbar-bread">
        <span className="topbar-edition">2026 EDITION</span>
        <span className="topbar-cat">{skill?.catTitle ?? '—'}</span>
        <span className="topbar-sep">›</span>
        <span className="topbar-skill">{skill?.name ?? '—'}</span>
      </div>

      <div className="topbar-right">
        <button className="topbar-nav-btn topbar-quiz-btn" onClick={onGlobalQuiz}>Take Level Quiz</button>

        <div className="sb-filter" style={{ display: 'inline-flex', gap: '4px' }}>
          {LEVELS.map(l => (
            <button
              key={l}
              className={`sb-filter-btn${activeLevel === l ? ' active' : ''}`}
              data-level={l}
              onClick={() => onLevelChange(l)}
            >
              {l.charAt(0).toUpperCase() + l.slice(1)}
            </button>
          ))}
        </div>

        {globalLevel && (
          <span className={`topbar-level-badge topbar-level-${globalLevel.level}`}>
            {globalLevel.level.charAt(0).toUpperCase() + globalLevel.level.slice(1)}
          </span>
        )}

        <div className="topbar-auth">
          {user ? (
            <div className="topbar-user">
              <div className="topbar-avatar">{initial}</div>
              <span className="topbar-username">{name}</span>
              <button className="topbar-signout-btn" onClick={handleSignOut}>Sign out</button>
            </div>
          ) : (
            <button className="topbar-nav-btn" onClick={openAuthModal}>Sign in</button>
          )}
        </div>

        <span className="topbar-counter">{currentIdx + 1} / {total}</span>
        <span className="topbar-hint">← → navigate</span>
        <button className="topbar-nav-btn" disabled={currentIdx === 0} onClick={() => onNavigate(-1)}>← Prev</button>
        <button className="topbar-nav-btn" disabled={currentIdx === total - 1} onClick={() => onNavigate(1)}>Next →</button>
      </div>
    </div>
  )
}
