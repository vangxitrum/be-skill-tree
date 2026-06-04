import type { SkillWithMeta } from './types'
import { CATS_1 } from '../data/data'
import { CATS_2 } from '../data/data2'
import { CATS_3 } from '../data/data3'
import { CATS_4 } from '../data/data4'
export { INTERVIEWS } from '../data/interviews'

export const CATS = [...CATS_1, ...CATS_2, ...CATS_3, ...CATS_4]

export const ALL_SKILLS: SkillWithMeta[] = CATS.flatMap(cat =>
  cat.skills.map(skill => ({
    ...skill,
    catId: cat.id,
    catTitle: cat.title,
    catIcon: cat.icon,
  }))
)
