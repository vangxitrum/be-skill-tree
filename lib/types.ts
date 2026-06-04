export type Level = 'all' | 'junior' | 'middle' | 'senior'
export type SkillLevel = 'junior' | 'middle' | 'senior'
export type QuizMode = null | 'flashcard' | 'global-quiz' | 'level-check'

export interface Example {
  title: string
  lang: string
  code: string
  note?: string
}

export interface BestPractice {
  type: 'do' | 'dont' | 'warn'
  text: string
}

export interface Skill {
  id: string
  name: string
  desc: string
  insight?: string
  levels: SkillLevel[]
  junior?: string[]
  middle?: string[]
  senior?: string[]
  bestPractices?: BestPractice[]
  examples?: Example[]
}

export interface Category {
  id: string
  icon: string
  title: string
  skills: Skill[]
}

export interface SkillWithMeta extends Skill {
  catId: string
  catTitle: string
  catIcon: string
}

export type InterviewItem = string | { q: string; hint?: string }

export interface InterviewLevel {
  junior?: InterviewItem[]
  middle?: InterviewItem[]
  senior?: InterviewItem[]
}

export type InterviewsMap = Record<string, InterviewLevel>

export interface FlashcardStates {
  known: number[]
  review: number[]
}

export interface LevelAssessmentData {
  level: SkillLevel
  quiz: Record<SkillLevel, { correct: number; total: number }>
  checklist: Record<SkillLevel, number[]>
}

export interface GlobalLevelData {
  level: SkillLevel
  scores: unknown
}

export interface ProgressData {
  fcMap: Record<string, FlashcardStates>
  laMap: Record<string, SkillLevel>
  globalLevel: GlobalLevelData | null
}
