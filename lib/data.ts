import type { SkillWithMeta } from './types'
import { CATS_1 } from '../data/data'
import { CATS_2 } from '../data/data2'
import { CATS_3 } from '../data/data3'
import { CATS_4 } from '../data/data4'
import { CATS_5 } from '../data/data5'
import { ENRICHMENT_1 } from '../data/enrichment1'
import { ENRICHMENT_2 } from '../data/enrichment2'
import { ENRICHMENT_3 } from '../data/enrichment3'
import { ENRICHMENT_4 } from '../data/enrichment4'
import { ENRICHMENT_5 } from '../data/enrichment5'
import { INTERVIEWS } from '../data/interviews'
export { INTERVIEWS }

export const CATS = [...CATS_1, ...CATS_2, ...CATS_3, ...CATS_4, ...CATS_5]
const CONTENT_ENRICHMENT = {
  ...ENRICHMENT_1,
  ...ENRICHMENT_2,
  ...ENRICHMENT_3,
  ...ENRICHMENT_4,
  ...ENRICHMENT_5,
}

function outcomeFrom(item: string | undefined, fallback: string) {
  if (!item) return fallback
  const strong = item.match(/<strong>(.*?)<\/strong>/)?.[1] ?? item
  return strong
    .replace(/<[^>]+>/g, '')
    .replace(/&gt;/g, '>')
    .replace(/&lt;/g, '<')
    .replace(/&amp;/g, '&')
    .replace(/[.\s]+$/, '')
}

export const ALL_SKILLS: SkillWithMeta[] = CATS.flatMap((cat, moduleIndex) =>
  cat.skills.map((skill, topicIndex) => {
    const enrichment = CONTENT_ENRICHMENT[skill.id]
    if (!enrichment) throw new Error(`Missing content enrichment for skill: ${skill.id}`)
    const concepts = (['junior', 'middle', 'senior'] as const)
      .reduce((total, level) => total + (skill[level]?.length ?? 0), 0)
    const practiceCount = (skill.examples?.length ?? 0) + (skill.bestPractices?.length ?? 0) + enrichment.checklist.length
    const questionCount = Object.values(INTERVIEWS[skill.id] ?? {})
      .reduce((total, questions) => total + (questions?.length ?? 0), 0)
    const priorTopics = cat.skills.slice(Math.max(0, topicIndex - 2), topicIndex)
    const relatedTopics = cat.skills
      .filter(candidate => candidate.id !== skill.id)
      .slice(Math.max(0, topicIndex - 1), topicIndex + 2)
      .slice(0, 3)

    return {
      ...skill,
      ...enrichment,
      catId: cat.id,
      catTitle: cat.title,
      catIcon: cat.icon,
      moduleIndex: moduleIndex + 1,
      topicIndex: topicIndex + 1,
      readingMinutes: Math.max(8, Math.ceil((concepts * 1.5 + practiceCount * 2.5) / 5) * 5),
      conceptCount: concepts,
      practiceCount,
      questionCount,
      prerequisites: priorTopics.map(topic => ({ id: topic.id, name: topic.name })),
      relatedTopics: relatedTopics.map(topic => ({ id: topic.id, name: topic.name })),
      outcomes: [
        outcomeFrom(skill.junior?.[0], `Explain the foundations of ${skill.name}`),
        outcomeFrom(skill.middle?.[0], `Apply ${skill.name} in production systems`),
        outcomeFrom(skill.senior?.[0], `Evaluate architecture trade-offs in ${skill.name}`),
      ],
    }
  })
)
