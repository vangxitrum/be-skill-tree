'use client'
import { useEffect, useRef } from 'react'

const REPO = 'vangxitrum/be-skill-tree'
const REPO_ID = 'R_kgDOSvlVZQp'
const CATEGORY_ID = 'DIC_kwDOSvlVZc4C-ZSI'

export default function Giscus({ skillId }: { skillId: string }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!ref.current) return
    ref.current.innerHTML = ''
    const script = document.createElement('script')
    script.src = 'https://giscus.app/client.js'
    script.setAttribute('data-repo', REPO)
    script.setAttribute('data-repo-id', REPO_ID)
    script.setAttribute('data-category-id', CATEGORY_ID)
    script.setAttribute('data-mapping', 'specific')
    script.setAttribute('data-term', skillId)
    script.setAttribute('data-strict', '1')
    script.setAttribute('data-reactions-enabled', '0')
    script.setAttribute('data-emit-metadata', '0')
    script.setAttribute('data-input-position', 'top')
    script.setAttribute('data-theme', 'dark')
    script.setAttribute('data-lang', 'en')
    script.setAttribute('data-loading', 'lazy')
    script.crossOrigin = 'anonymous'
    script.async = true
    ref.current.appendChild(script)
  }, [skillId])

  return <div ref={ref} id="sv-comments" />
}
