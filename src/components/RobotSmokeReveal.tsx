import { useEffect, useRef, useState } from 'react'
import { FastForward } from 'lucide-react'
import { vaultAudio } from '../utils/vaultAudio'

interface RobotSmokeRevealProps {
  active: boolean
  onComplete: () => void
  onTipUpdate?: (normX: number, normY: number) => void
}

interface SmokePuff {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  grow: number
  life: number
  maxLife: number
  color: 'white' | 'cyan' | 'purple'
}

/** Creates a soft radial-gradient cloud sprite canvas for silky 60fps smoke puffs. */
function createSmokeSprite(r: number, g: number, b: number): HTMLCanvasElement {
  const size = 128
  const c = document.createElement('canvas')
  c.width = size
  c.height = size
  const ctx = c.getContext('2d')!
  const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2)
  grad.addColorStop(0, `rgba(${r},${g},${b},0.6)`)
  grad.addColorStop(0.32, `rgba(${r},${g},${b},0.28)`)
  grad.addColorStop(0.68, `rgba(${r},${g},${b},0.08)`)
  grad.addColorStop(1, `rgba(${r},${g},${b},0)`)
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, size, size)
  return c
}

/**
 * Full-screen cinematic smoke-writing overlay triggered automatically right after the
 * mechanical vault door opens (or anytime via the "SPRAY NAME" button).
 *
 * Uses a razor-sharp progressive mist-masked typography reveal directly synchronized
 * with a pressurized volumetric spray jet from VALKYRIE-01's emitter, surrounded by
 * billowing cyan/white/purple smoke plumes that gently drift upward and dissolve into
 * the live portfolio hero behind it.
 */
export function RobotSmokeReveal({ active, onComplete, onTipUpdate }: RobotSmokeRevealProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [phaseLabel, setPhaseLabel] = useState('VALKYRIE-01 // SPRAYING IDENTITY SMOKE')

  useEffect(() => {
    if (!active) return
    const canvas = canvasRef.current
    if (!canvas) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) {
      const t = window.setTimeout(onComplete, 900)
      return () => window.clearTimeout(t)
    }

    const ctx = canvas.getContext('2d')!
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    let w = window.innerWidth
    let h = window.innerHeight
    canvas.width = Math.floor(w * dpr)
    canvas.height = Math.floor(h * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const whiteSprite = createSmokeSprite(244, 251, 255)
    const cyanSprite = createSmokeSprite(56, 232, 255)
    const purpleSprite = createSmokeSprite(192, 132, 252)

    const puffs: SmokePuff[] = []

    const getLayout = () => {
      const mechEl = document.querySelector('[data-mech-emitter="valkyrie"]')
      let originX = w * 0.78
      let originY = h * 0.44
      let rightBound = w * 0.66

      if (mechEl) {
        const r = mechEl.getBoundingClientRect()
        originX = r.left + r.width * 0.34
        originY = r.top + r.height * 0.44
        if (w >= 768 && r.left > w * 0.4) {
          rightBound = r.left - 36
        } else {
          rightBound = w - 24
        }
      }

      const isNarrow = w < 768
      const zoneLeft = isNarrow ? 24 : Math.max(36, w * 0.05)
      const zoneWidth = Math.max(240, rightBound - zoneLeft)
      const centerX = zoneLeft + zoneWidth / 2

      // Size font cleanly so "BHARADWAJ S" fits completely inside the left/open space!
      const fontSize = Math.max(
        26,
        Math.min(isNarrow ? 48 : 74, Math.floor(zoneWidth / 9.2))
      )
      const line1Y = h * (isNarrow ? 0.35 : 0.42)
      const line2Y = line1Y + fontSize * 1.38

      return { originX, originY, centerX, fontSize, line1Y, line2Y, zoneWidth }
    }

    const startTime = performance.now()
    const line1Duration = 1.65
    const line2Duration = 2.25
    const sprayDuration = line1Duration + line2Duration
    const holdDuration = 1.9
    const fadeDuration = 1.35
    const totalDuration = sprayDuration + holdDuration + fadeDuration

    if (!vaultAudio.isMuted()) {
      vaultAudio.playSmokeSpray(sprayDuration)
    }

    let rafId = 0
    let lastFrame = startTime
    let lastLabel = ''

    const spawnPuff = (
      x: number,
      y: number,
      vx: number,
      vy: number,
      size: number,
      grow: number,
      maxLife: number,
      color: 'white' | 'cyan' | 'purple'
    ) => {
      if (puffs.length > 480) puffs.shift()
      puffs.push({ x, y, vx, vy, size, grow, life: 0, maxLife, color })
    }

    const drawSmokyText = (
      text: string,
      cx: number,
      cy: number,
      fontSize: number,
      revealWidth: number,
      textLeft: number,
      globalFade: number,
      riseOffset: number
    ) => {
      if (revealWidth <= 1) return

      ctx.save()
      ctx.beginPath()
      ctx.rect(textLeft - 24, cy - fontSize * 1.1 - riseOffset, revealWidth + 24, fontSize * 2.2)
      ctx.clip()

      ctx.font = `800 ${fontSize}px "Orbitron", "Space Grotesk", sans-serif`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'

      // Soft outer volumetric mist aura behind letters
      ctx.globalAlpha = 0.48 * globalFade
      ctx.shadowColor = '#38e8ff'
      ctx.shadowBlur = 32
      ctx.fillStyle = '#7ceeff'
      ctx.fillText(text, cx, cy - riseOffset)

      // Subtle purple chromatic vapor layer
      ctx.globalAlpha = 0.34 * globalFade
      ctx.shadowColor = '#c084fc'
      ctx.shadowBlur = 22
      ctx.fillStyle = '#e9d5ff'
      ctx.fillText(text, cx + 2, cy - riseOffset + 1.5)

      // Crisp luminous smoky core letters
      ctx.globalAlpha = 0.96 * globalFade
      const grad = ctx.createLinearGradient(textLeft, cy - fontSize * 0.5, textLeft + revealWidth + 80, cy + fontSize * 0.5)
      grad.addColorStop(0, '#ffffff')
      grad.addColorStop(0.55, '#d4f8ff')
      grad.addColorStop(1, '#e9d5ff')
      ctx.shadowColor = 'rgba(255,255,255,0.85)'
      ctx.shadowBlur = 14
      ctx.fillStyle = grad
      ctx.fillText(text, cx, cy - riseOffset)

      ctx.restore()
    }

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastFrame) / 1000)
      lastFrame = now
      const elapsed = (now - startTime) / 1000

      if (elapsed >= totalDuration) {
        onComplete()
        return
      }

      const nextLabel =
        elapsed < sprayDuration
          ? 'VALKYRIE-01 // SPRAYING IDENTITY SMOKE'
          : elapsed < sprayDuration + holdDuration
            ? 'SRUJAN BHARADWAJ S'
            : 'ENTERING PORTFOLIO...'
      if (nextLabel !== lastLabel) {
        lastLabel = nextLabel
        setPhaseLabel(nextLabel)
      }

      const { originX, originY, centerX, fontSize, line1Y, line2Y } = getLayout()

      ctx.font = `800 ${fontSize}px "Orbitron", "Space Grotesk", sans-serif`
      const line1W = ctx.measureText('SRUJAN').width
      const line2W = ctx.measureText('BHARADWAJ S').width
      const line1Left = centerX - line1W / 2
      const line2Left = centerX - line2W / 2

      ctx.clearRect(0, 0, w, h)

      // Atmospheric dark scrim so glowing smoke letters pop dramatically over the page
      const scrimAlpha =
        elapsed < 0.3
          ? (elapsed / 0.3) * 0.72
          : elapsed < sprayDuration + holdDuration
            ? 0.72
            : 0.72 * Math.max(0, 1 - (elapsed - sprayDuration - holdDuration) / fadeDuration)
      ctx.fillStyle = `rgba(3, 6, 14, ${scrimAlpha})`
      ctx.fillRect(0, 0, w, h)

      const globalFade =
        elapsed > sprayDuration + holdDuration
          ? Math.max(0, 1 - (elapsed - sprayDuration - holdDuration) / fadeDuration)
          : 1
      const riseOffset =
        elapsed > sprayDuration + holdDuration
          ? Math.pow((elapsed - sprayDuration - holdDuration) / fadeDuration, 1.35) * 46
          : 0

      // Reveal progress for each line
      const p1 = Math.max(0, Math.min(1, elapsed / line1Duration))
      const p2 = Math.max(0, Math.min(1, (elapsed - line1Duration) / line2Duration))

      // Subtle rising mist layer behind letters
      ctx.globalCompositeOperation = 'screen'
      for (let i = puffs.length - 1; i >= 0; i--) {
        const p = puffs[i]
        p.life += dt
        if (p.life >= p.maxLife) {
          puffs.splice(i, 1)
          continue
        }
        p.x += p.vx * dt + Math.sin(elapsed * 2.4 + i) * 0.35
        p.y += p.vy * dt
        p.size += p.grow * dt
        const a = Math.max(0, (1 - p.life / p.maxLife) * 0.36) * globalFade
        if (a <= 0.006) continue
        ctx.globalAlpha = a
        const spr = p.color === 'cyan' ? cyanSprite : p.color === 'purple' ? purpleSprite : whiteSprite
        ctx.drawImage(spr, p.x - p.size / 2, p.y - p.size / 2, p.size, p.size)
      }
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 1

      // Draw crisp glowing smoky typography masked dynamically left-to-right!
      drawSmokyText('SRUJAN', centerX, line1Y, fontSize, p1 * (line1W + 26), line1Left, globalFade, riseOffset)
      drawSmokyText('BHARADWAJ S', centerX, line2Y, fontSize, p2 * (line2W + 26), line2Left, globalFade, riseOffset)

      // Live volumetric pressurized spray jet & billowing smoke emitted during spray phase
      if (elapsed < sprayDuration) {
        const isLine1 = elapsed < line1Duration
        const tipX = isLine1 ? line1Left + p1 * line1W : line2Left + p2 * line2W
        const tipY =
          (isLine1 ? line1Y : line2Y) + Math.sin(elapsed * 26) * (fontSize * 0.24)

        if (onTipUpdate) {
          onTipUpdate((tipX / w - 0.5) * 2, (tipY / h - 0.5) * 2)
        }

        // Spawn dense swirling smoke clouds right at the moving writing nozzle tip
        for (let k = 0; k < 4; k++) {
          spawnPuff(
            tipX + (Math.random() - 0.5) * 24,
            tipY + (Math.random() - 0.5) * (fontSize * 0.65),
            (Math.random() - 0.5) * 48 - 18,
            -22 - Math.random() * 38,
            34 + Math.random() * 44,
            46,
            1.15 + Math.random() * 0.85,
            k === 0 ? 'white' : k === 1 ? 'cyan' : Math.random() > 0.5 ? 'purple' : 'cyan'
          )
        }

        // Draw glowing volumetric pressurized mist cone jet from VALKYRIE-01 to writing tip!
        const dx = tipX - originX
        const dy = tipY - originY
        const dist = Math.hypot(dx, dy)
        const angle = Math.atan2(dy, dx)

        ctx.save()
        ctx.translate(originX, originY)
        ctx.rotate(angle)
        const jetGrad = ctx.createLinearGradient(0, 0, dist, 0)
        jetGrad.addColorStop(0, 'rgba(56, 243, 255, 0.92)')
        jetGrad.addColorStop(0.28, 'rgba(210, 248, 255, 0.48)')
        jetGrad.addColorStop(0.75, 'rgba(56, 243, 255, 0.16)')
        jetGrad.addColorStop(1, 'rgba(255, 255, 255, 0.65)')
        ctx.fillStyle = jetGrad
        ctx.beginPath()
        ctx.moveTo(0, -4.5)
        ctx.lineTo(dist, -fontSize * 0.52)
        ctx.lineTo(dist, fontSize * 0.52)
        ctx.lineTo(0, 4.5)
        ctx.closePath()
        ctx.fill()
        ctx.restore()

        // Nozzle & impact mist flares
        ctx.globalCompositeOperation = 'screen'
        ctx.drawImage(cyanSprite, originX - 38, originY - 38, 76, 76)
        ctx.drawImage(whiteSprite, tipX - 52, tipY - 52, 104, 104)
        ctx.globalCompositeOperation = 'source-over'
      }

      rafId = requestAnimationFrame(render)
    }

    rafId = requestAnimationFrame(render)

    const onResize = () => {
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    window.addEventListener('resize', onResize)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', onResize)
    }
  }, [active, onComplete, onTipUpdate])

  if (!active) return null

  return (
    <div className="pointer-events-none fixed inset-0 z-45 overflow-hidden no-print">
      <canvas ref={canvasRef} className="h-full w-full" />

      <div className="absolute inset-x-0 bottom-7 flex items-center justify-center gap-3 px-4">
        <span className="rounded-full border border-cyan-400/40 bg-[#050c1a]/88 px-4 py-1.5 font-mono-tech text-[10px] font-semibold tracking-[0.2em] text-cyan-200 backdrop-blur-md">
          {phaseLabel}
        </span>

        <button
          type="button"
          onClick={onComplete}
          className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#050c1a]/88 px-4 py-1.5 font-mono-tech text-[10px] tracking-[0.16em] text-slate-200 backdrop-blur-md transition hover:border-cyan-400/60 hover:text-cyan-200"
        >
          <span>SKIP</span>
          <FastForward className="h-3 w-3" />
        </button>
      </div>
    </div>
  )
}
