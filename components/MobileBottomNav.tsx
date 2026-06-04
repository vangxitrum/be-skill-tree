'use client'

interface Props {
  currentIdx: number
  total: number
  onNavigate: (delta: number) => void
  hidden: boolean
}

export default function MobileBottomNav({ currentIdx, total, onNavigate, hidden }: Props) {
  return (
    <div className="mobile-bottom-nav" id="mobile-bottom-nav" style={hidden ? { display: 'none' } : {}}>
      <button className="mb-nav-btn" disabled={currentIdx === 0} onClick={() => onNavigate(-1)}>← Prev</button>
      <span className="mb-counter">{currentIdx + 1} / {total}</span>
      <button className="mb-nav-btn mb-nav-next" disabled={currentIdx === total - 1} onClick={() => onNavigate(1)}>Next →</button>
    </div>
  )
}
