import type { SupabaseClient } from '@supabase/supabase-js'
import type { FlashcardStates, LevelAssessmentData, GlobalLevelData, SkillLevel } from './types'

export async function saveFlashcardProgress(
  supabase: SupabaseClient,
  uid: string | null,
  skillId: string,
  cardStates: FlashcardStates
): Promise<void> {
  localStorage.setItem('fc_' + skillId, JSON.stringify(cardStates))
  if (!uid) return
  await supabase.from('flashcard_progress').upsert(
    { skill_id: skillId, uid, card_states: cardStates, updated_at: new Date().toISOString() },
    { onConflict: 'skill_id,uid' }
  )
}

export async function loadFlashcardProgress(
  supabase: SupabaseClient,
  uid: string | null,
  skillId: string
): Promise<FlashcardStates | null> {
  if (uid) {
    const r = await supabase
      .from('flashcard_progress').select('card_states')
      .eq('skill_id', skillId).eq('uid', uid).maybeSingle()
    if (!r.error && r.data) return r.data.card_states as FlashcardStates
  }
  const raw = localStorage.getItem('fc_' + skillId)
  return raw ? (JSON.parse(raw) as FlashcardStates) : null
}

export async function saveLevelAssessment(
  supabase: SupabaseClient,
  uid: string | null,
  skillId: string,
  assessment: LevelAssessmentData
): Promise<void> {
  localStorage.setItem('la_' + skillId, JSON.stringify(assessment))
  if (!uid) return
  await supabase.from('level_assessment').upsert(
    {
      skill_id: skillId, uid,
      level: assessment.level,
      quiz_data: assessment.quiz,
      checklist_data: assessment.checklist,
      assessed_at: new Date().toISOString(),
    },
    { onConflict: 'skill_id,uid' }
  )
}

export async function loadLevelAssessment(
  supabase: SupabaseClient,
  uid: string | null,
  skillId: string
): Promise<LevelAssessmentData | null> {
  if (uid) {
    const r = await supabase
      .from('level_assessment').select('level, quiz_data, checklist_data')
      .eq('skill_id', skillId).eq('uid', uid).maybeSingle()
    if (!r.error && r.data)
      return { level: r.data.level as SkillLevel, quiz: r.data.quiz_data, checklist: r.data.checklist_data }
  }
  const raw = localStorage.getItem('la_' + skillId)
  return raw ? (JSON.parse(raw) as LevelAssessmentData) : null
}

export async function saveGlobalLevel(
  supabase: SupabaseClient,
  uid: string | null,
  data: GlobalLevelData
): Promise<void> {
  localStorage.setItem('global_level', JSON.stringify(data))
  if (!uid) return
  await supabase.from('global_level_assessment').upsert(
    { uid, level: data.level, score_data: data.scores, assessed_at: new Date().toISOString() },
    { onConflict: 'uid' }
  )
}

export async function loadGlobalLevel(
  supabase: SupabaseClient,
  uid: string | null
): Promise<GlobalLevelData | null> {
  if (uid) {
    const r = await supabase
      .from('global_level_assessment').select('level, score_data')
      .eq('uid', uid).maybeSingle()
    if (!r.error && r.data) return { level: r.data.level as SkillLevel, scores: r.data.score_data }
  }
  const raw = localStorage.getItem('global_level')
  return raw ? (JSON.parse(raw) as GlobalLevelData) : null
}

export async function migrateLocalStorageToSupabase(
  supabase: SupabaseClient,
  uid: string
): Promise<void> {
  const keys: string[] = []
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)
    if (k) keys.push(k)
  }
  for (const key of keys) {
    try {
      if (key.startsWith('fc_')) {
        const states = JSON.parse(localStorage.getItem(key)!) as FlashcardStates
        await supabase.from('flashcard_progress').upsert(
          { skill_id: key.slice(3), uid, card_states: states, updated_at: new Date().toISOString() },
          { onConflict: 'skill_id,uid', ignoreDuplicates: true }
        )
      } else if (key.startsWith('la_')) {
        const payload = JSON.parse(localStorage.getItem(key)!) as LevelAssessmentData
        await supabase.from('level_assessment').upsert(
          {
            skill_id: key.slice(3), uid,
            level: payload.level, quiz_data: payload.quiz,
            checklist_data: payload.checklist, assessed_at: new Date().toISOString(),
          },
          { onConflict: 'skill_id,uid', ignoreDuplicates: true }
        )
      }
    } catch { /* skip malformed entries */ }
  }
  const glRaw = localStorage.getItem('global_level')
  if (glRaw) {
    try {
      const gl = JSON.parse(glRaw) as GlobalLevelData
      await supabase.from('global_level_assessment').upsert(
        { uid, level: gl.level, score_data: gl.scores, assessed_at: new Date().toISOString() },
        { onConflict: 'uid', ignoreDuplicates: true }
      )
    } catch { /* skip */ }
  }
}

export async function loadAllProgressData(
  supabase: SupabaseClient,
  uid: string | null
): Promise<{ fcMap: Record<string, FlashcardStates>; laMap: Record<string, SkillLevel> }> {
  const fcMap: Record<string, FlashcardStates> = {}
  const laMap: Record<string, SkillLevel> = {}

  if (uid) {
    const [fcRes, laRes] = await Promise.all([
      supabase.from('flashcard_progress').select('skill_id, card_states').eq('uid', uid),
      supabase.from('level_assessment').select('skill_id, level').eq('uid', uid),
    ])
    ;(fcRes.data ?? []).forEach(r => { fcMap[r.skill_id] = r.card_states as FlashcardStates })
    ;(laRes.data ?? []).forEach(r => { laMap[r.skill_id] = r.level as SkillLevel })
  } else {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (!k) continue
      try {
        if (k.startsWith('fc_')) fcMap[k.slice(3)] = JSON.parse(localStorage.getItem(k)!) as FlashcardStates
        else if (k.startsWith('la_')) laMap[k.slice(3)] = (JSON.parse(localStorage.getItem(k)!) as LevelAssessmentData).level
      } catch { /* skip */ }
    }
  }
  return { fcMap, laMap }
}
