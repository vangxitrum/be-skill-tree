import { ALL_SKILLS } from '../../../lib/data'

export async function generateStaticParams() {
  return ALL_SKILLS.map(s => ({ id: s.id }))
}

export default function SkillPage() {
  return null
}
