import { useRef, type ReactNode } from 'react'

interface MagneticButtonProps {
  children: ReactNode
  className?: string
  strength?: number
}

/**
 * Adds a silky magnetic cursor-attraction effect to interactive buttons & links.
 */
export function MagneticButton({
  children,
  className = '',
  strength = 0.24,
}: MagneticButtonProps) {
  const wrapperRef = useRef<HTMLDivElement>(null)

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !wrapperRef.current) return
    const rect = wrapperRef.current.getBoundingClientRect()
    const dx = e.clientX - (rect.left + rect.width / 2)
    const dy = e.clientY - (rect.top + rect.height / 2)
    wrapperRef.current.style.transform = `translate3d(${dx * strength}px, ${dy * strength}px, 0)`
  }

  const handleLeave = () => {
    if (!wrapperRef.current) return
    wrapperRef.current.style.transform = 'translate3d(0px, 0px, 0)'
  }

  return (
    <div
      ref={wrapperRef}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`inline-block transition-transform duration-300 ease-out will-change-transform ${className}`}
    >
      {children}
    </div>
  )
}
