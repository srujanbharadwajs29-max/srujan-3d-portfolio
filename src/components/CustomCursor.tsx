import { useEffect, useRef, useState } from 'react'

/**
 * Sleek futuristic reticle cursor + soft cursor-following ambient light aura.
 * Automatically disabled on coarse-pointer (touch) devices and reduced motion.
 */
export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const auraRef = useRef<HTMLDivElement>(null)
  const [enabled, setEnabled] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [pressed, setPressed] = useState(false)

  useEffect(() => {
    const isFinePointer = window.matchMedia('(pointer: fine)').matches
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!isFinePointer || reduced) return

    queueMicrotask(() => setEnabled(true))
    document.body.classList.add('custom-cursor-active')

    const mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 }
    const ring = { x: mouse.x, y: mouse.y }
    const aura = { x: mouse.x, y: mouse.y }

    const onMove = (e: PointerEvent) => {
      mouse.x = e.clientX
      mouse.y = e.clientY
      const target = e.target as HTMLElement | null
      const interactive = Boolean(
        target?.closest('a, button, input, select, textarea, [role="link"], [role="button"]')
      )
      setHovered(interactive)
    }

    const onDown = () => setPressed(true)
    const onUp = () => setPressed(false)

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    window.addEventListener('pointerup', onUp, { passive: true })

    let rafId = 0
    const tick = () => {
      rafId = requestAnimationFrame(tick)
      ring.x += (mouse.x - ring.x) * 0.16
      ring.y += (mouse.y - ring.y) * 0.16
      aura.x += (mouse.x - aura.x) * 0.08
      aura.y += (mouse.y - aura.y) * 0.08

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouse.x}px, ${mouse.y}px, 0) translate(-50%, -50%)`
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ring.x}px, ${ring.y}px, 0) translate(-50%, -50%)`
      }
      if (auraRef.current) {
        auraRef.current.style.transform = `translate3d(${aura.x}px, ${aura.y}px, 0) translate(-50%, -50%)`
      }
    }
    tick()

    return () => {
      cancelAnimationFrame(rafId)
      document.body.classList.remove('custom-cursor-active')
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
    }
  }, [])

  if (!enabled) return null

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[90] overflow-hidden no-print">
      {/* Soft cursor-following ambient spotlight */}
      <div
        ref={auraRef}
        className="absolute left-0 top-0 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(0,229,255,0.085)_0%,rgba(59,130,246,0.04)_36%,transparent_70%)]"
      />
      {/* Trailing outer reticle ring */}
      <div
        ref={ringRef}
        className={`absolute left-0 top-0 rounded-full border transition-[width,height,border-color,background-color] duration-200 ${
          hovered
            ? 'h-12 w-12 border-cyan-300/80 bg-cyan-400/10'
            : 'h-8 w-8 border-cyan-400/45 bg-transparent'
        } ${pressed ? 'scale-75' : 'scale-100'}`}
      />
      {/* Crisp center dot */}
      <div
        ref={dotRef}
        className={`absolute left-0 top-0 rounded-full bg-cyan-300 shadow-[0_0_12px_#00e5ff] transition-[width,height] duration-150 ${
          hovered ? 'h-1.5 w-1.5' : 'h-2 w-2'
        }`}
      />
    </div>
  )
}
