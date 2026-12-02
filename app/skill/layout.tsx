'use client'
import { useState, useEffect, useCallback } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import type { Level, QuizMode } from '../../lib/types'
import { ALL_SKILLS, CATS } from '../../lib/data'
import { useAuth } from '../../components/AuthProvider'
import { useProgressData } from '../../lib/hooks'
import Sidebar from '../../components/Sidebar'
import TopBar from '../../components/TopBar'
import SkillView from '../../components/SkillView'
import MobileBottomNav from '../../components/MobileBottomNav'
import AuthModal from '../../components/AuthModal'
import FlashcardMode from '../../components/FlashcardMode'
import GlobalQuizMode from '../../components/GlobalQuizMode'
import LevelCheckMode from '../../components/LevelCheckMode'

export default function SkillLayout({ children: _children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const { user } = useAuth()

  const skillId = pathname.replace('/skill/', '')
  const currentIdx = ALL_SKILLS.findIndex(s => s.id === skillId)
  const skill = ALL_SKILLS[currentIdx]

  const [activeLevel, setActiveLevel] = useState<Level>('all')
  const [quizMode, setQuizMode] = useState<QuizMode>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const [progressData, refreshProgress] = useProgressData(user)

  useEffect(() => {
    document.body.classList.toggle('sidebar-open', sidebarOpen)
    return () => document.body.classList.remove('sidebar-open')
  }, [sidebarOpen])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (e.key === 'ArrowLeft' || e.key === 'k') navigate(-1)
      if (e.key === 'ArrowRight' || e.key === 'j') navigate(1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }) // eslint-disable-line react-hooks/exhaustive-deps

  function navigate(delta: number) {
    const next = ALL_SKILLS[currentIdx + delta]
    if (next) { setQuizMode(null); router.push(`/skill/${next.id}`) }
  }

  return (
    <>
      <aside className={`sidebar${sidebarOpen ? ' open' : ''}`} id="sidebar">
        <Sidebar
          cats={CATS}
          allSkills={ALL_SKILLS}
          currentSkillId={skillId}
          activeLevel={activeLevel}
          onClose={() => setSidebarOpen(false)}
          fcMap={progressData.fcMap}
          laMap={progressData.laMap}
        />
      </aside>
      <div className={`sidebar-backdrop${sidebarOpen ? ' visible' : ''}`} onClick={() => setSidebarOpen(false)} />

      <div className="main">
        <TopBar
          skill={skill}
          currentIdx={currentIdx}
          total={ALL_SKILLS.length}
          activeLevel={activeLevel}
          onLevelChange={setActiveLevel}
          onGlobalQuiz={() => setQuizMode('global-quiz')}
          onHamburger={() => setSidebarOpen(o => !o)}
          sidebarOpen={sidebarOpen}
          onNavigate={navigate}
          globalLevel={progressData.globalLevel}
        />

        {quizMode === 'flashcard' && skill && (
          <FlashcardMode
            skillId={skillId}
            onClose={() => setQuizMode(null)}
            onProgressUpdate={refreshProgress}
          />
        )}
        {quizMode === 'global-quiz' && (
          <GlobalQuizMode onClose={() => setQuizMode(null)} />
        )}
        {quizMode === 'level-check' && skill && (
          <LevelCheckMode
            skillId={skillId}
            onClose={() => setQuizMode(null)}
            onProgressUpdate={refreshProgress}
          />
        )}
        {!quizMode && skill && (
          <SkillView
            skill={skill}
            activeLevel={activeLevel}
            onFlashcard={() => setQuizMode('flashcard')}
            onLevelCheck={() => setQuizMode('level-check')}
          />
        )}

        <MobileBottomNav
          currentIdx={currentIdx}
          total={ALL_SKILLS.length}
          onNavigate={navigate}
          hidden={quizMode !== null}
        />
      </div>

      <AuthModal />
    </>
  )
}
