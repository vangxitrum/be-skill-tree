import { redirect } from 'next/navigation'
import { ALL_SKILLS } from '../lib/data'

export default function Home() {
  redirect(`/skill/${ALL_SKILLS[0].id}`)
}
