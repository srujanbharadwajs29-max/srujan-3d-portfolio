import { useCallback, useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import gsap from 'gsap'
import { FastForward, Play, Volume2, VolumeX } from 'lucide-react'
import { vaultAudio } from '../utils/vaultAudio'

interface VaultIntroProps {
  onComplete: () => void
}

/** Procedural brushed heavy-steel texture set (albedo + bump + roughness). */
function createBrushedSteelTextures() {
  const size = 512
  const albedo = document.createElement('canvas')
  albedo.width = size
  albedo.height = size
  const ctx = albedo.getContext('2d')!

  const grad = ctx.createRadialGradient(size / 2, size / 2, 20, size / 2, size / 2, size * 0.65)
  grad.addColorStop(0, '#5a6676')
  grad.addColorStop(0.55, '#3b4452')
  grad.addColorStop(1, '#202630')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, size, size)

  // Concentric brushed machining lines
  for (let i = 0; i < 420; i++) {
    const r = (i / 420) * size * 0.72
    const alpha = 0.025 + Math.random() * 0.055
    ctx.strokeStyle = Math.random() > 0.5 ? `rgba(210,225,245,${alpha})` : `rgba(15,20,28,${alpha})`
    ctx.lineWidth = 0.8 + Math.random() * 1.4
    ctx.beginPath()
    ctx.arc(size / 2, size / 2, r, 0, Math.PI * 2)
    ctx.stroke()
  }

  // Subtle industrial scratches & panel seam ticks
  ctx.strokeStyle = 'rgba(0,229,255,0.08)'
  ctx.lineWidth = 1
  for (let k = 0; k < 24; k++) {
    const a = (k / 24) * Math.PI * 2
    ctx.beginPath()
    ctx.moveTo(size / 2 + Math.cos(a) * 145, size / 2 + Math.sin(a) * 145)
    ctx.lineTo(size / 2 + Math.cos(a) * 238, size / 2 + Math.sin(a) * 238)
    ctx.stroke()
  }

  const bump = document.createElement('canvas')
  bump.width = size
  bump.height = size
  const bCtx = bump.getContext('2d')!
  bCtx.fillStyle = '#808080'
  bCtx.fillRect(0, 0, size, size)
  for (let i = 0; i < 650; i++) {
    const r = (i / 650) * size * 0.72
    const v = 100 + Math.floor(Math.random() * 58)
    bCtx.strokeStyle = `rgb(${v},${v},${v})`
    bCtx.lineWidth = 1.2
    bCtx.beginPath()
    bCtx.arc(size / 2, size / 2, r, 0, Math.PI * 2)
    bCtx.stroke()
  }

  const albedoMap = new THREE.CanvasTexture(albedo)
  albedoMap.colorSpace = THREE.SRGBColorSpace
  const bumpMap = new THREE.CanvasTexture(bump)
  return { albedoMap, bumpMap }
}

/** Procedural engraved degree dial texture for the concentric vault rings. */
function createDialRingTexture() {
  const size = 512
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#242c38'
  ctx.fillRect(0, 0, size, size)

  const cx = size / 2
  const cy = size / 2
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2
    const major = i % 6 === 0
    ctx.strokeStyle = major ? '#38e8ff' : '#64748b'
    ctx.lineWidth = major ? 3 : 1.5
    ctx.beginPath()
    ctx.moveTo(cx + Math.cos(a) * (major ? 196 : 206), cy + Math.sin(a) * (major ? 196 : 206))
    ctx.lineTo(cx + Math.cos(a) * 238, cy + Math.sin(a) * 238)
    ctx.stroke()
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/** Generates a genuine extruded 3D gear with involute-style teeth and center shaft hole. */
function createGearGeometry(
  outerR: number,
  innerR: number,
  teeth: number,
  toothHeight: number,
  depth: number,
  holeR: number
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape()
  const step = (Math.PI * 2) / teeth

  for (let i = 0; i < teeth; i++) {
    const a0 = i * step
    const a1 = a0 + step * 0.2
    const a2 = a0 + step * 0.34
    const a3 = a0 + step * 0.56
    const a4 = a0 + step * 0.7

    const rBase = innerR
    const rTip = outerR + toothHeight

    if (i === 0) shape.moveTo(Math.cos(a0) * rBase, Math.sin(a0) * rBase)
    else shape.lineTo(Math.cos(a0) * rBase, Math.sin(a0) * rBase)
    shape.lineTo(Math.cos(a1) * rBase, Math.sin(a1) * rBase)
    shape.lineTo(Math.cos(a2) * rTip, Math.sin(a2) * rTip)
    shape.lineTo(Math.cos(a3) * rTip, Math.sin(a3) * rTip)
    shape.lineTo(Math.cos(a4) * rBase, Math.sin(a4) * rBase)
  }
  shape.closePath()

  if (holeR > 0.01) {
    const hole = new THREE.Path()
    hole.absarc(0, 0, holeR, 0, Math.PI * 2, true)
    shape.holes.push(hole)
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.015,
    bevelSegments: 2,
    curveSegments: 16,
  })
  geo.center()
  return geo
}

/** Generates a 3D hex nut / bolt head mesh geometry. */
function createHexBoltGeometry(radius: number, height: number): THREE.CylinderGeometry {
  return new THREE.CylinderGeometry(radius, radius, height, 6)
}

export function VaultIntro({ onComplete }: VaultIntroProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const timelineRef = useRef<gsap.core.Timeline | null>(null)
  const completedRef = useRef(false)
  const lightOverlayRef = useRef<HTMLDivElement>(null)
  const progressFillRef = useRef<HTMLDivElement>(null)

  const [muted, setMuted] = useState(() => vaultAudio.isMuted())
  const [stageLabel, setStageLabel] = useState('INITIALIZING VAULT ENVIRONMENT')
  const [progressPct, setProgressPct] = useState(0)
  const [entering, setEntering] = useState(false)
  const [webglFailed, setWebglFailed] = useState(false)

  const finishIntro = useCallback(() => {
    if (completedRef.current) return
    completedRef.current = true
    setEntering(true)
    if (timelineRef.current) {
      timelineRef.current.kill()
    }
    vaultAudio.playLightReveal()
    window.setTimeout(() => {
      onComplete()
    }, 520)
  }, [onComplete])

  const handleToggleMute = () => {
    const next = !muted
    setMuted(next)
    vaultAudio.setMuted(next)
  }

  const handleEnableSoundAndRestart = () => {
    setMuted(false)
    vaultAudio.setMuted(false)
    if (timelineRef.current) {
      timelineRef.current.restart(true, false)
    }
  }

  const handleReplaySequence = () => {
    if (timelineRef.current) {
      if (!muted) vaultAudio.startAmbience()
      timelineRef.current.restart(true, false)
    }
  }

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(0x03060d, 0.055)

    const width = container.clientWidth || window.innerWidth
    const height = container.clientHeight || window.innerHeight
    const isMobile = width < 768

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100)
    const baseCamZ = isMobile ? 9.6 : 6.9
    camera.position.set(0, 0.08, baseCamZ + 1.4)

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      })
    } catch {
      queueMicrotask(() => setWebglFailed(true))
      return
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2))
    renderer.setSize(width, height)
    renderer.setClearColor(0x020409, 1)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 0.25 // Starts almost completely dark!
    container.appendChild(renderer.domElement)

    // Textures
    const { albedoMap, bumpMap } = createBrushedSteelTextures()
    const dialTex = createDialRingTexture()

    // Heavy metallic PBR materials
    const armorSteelMat = new THREE.MeshStandardMaterial({
      map: albedoMap,
      bumpMap,
      bumpScale: 0.025,
      color: 0x627082,
      metalness: 0.9,
      roughness: 0.34,
    })

    const darkBulkheadMat = new THREE.MeshStandardMaterial({
      color: 0x161c26,
      metalness: 0.86,
      roughness: 0.45,
    })

    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xdce6f2,
      metalness: 0.98,
      roughness: 0.14,
    })

    const gunmetalMat = new THREE.MeshStandardMaterial({
      color: 0x2c3645,
      metalness: 0.92,
      roughness: 0.28,
    })

    const bronzeGearMat = new THREE.MeshStandardMaterial({
      color: 0x9aaec2,
      metalness: 0.95,
      roughness: 0.22,
    })

    const cyanGearMat = new THREE.MeshStandardMaterial({
      color: 0x456b84,
      metalness: 0.9,
      roughness: 0.26,
      emissive: new THREE.Color(0x0088b8),
      emissiveIntensity: 0.35,
    })

    const dialMat = new THREE.MeshStandardMaterial({
      map: dialTex,
      metalness: 0.88,
      roughness: 0.32,
      emissive: new THREE.Color(0x00b8e6),
      emissiveIntensity: 0.18,
    })

    const cyanGlowMat = new THREE.MeshBasicMaterial({ color: 0x38e8ff })
    const blueGlowMat = new THREE.MeshBasicMaterial({ color: 0x3b82f6 })

    // --- CINEMATIC LIGHTING ---
    const ambient = new THREE.AmbientLight(0x47688a, 0.22)
    scene.add(ambient)

    const keyLight = new THREE.DirectionalLight(0xd9ecff, 0.1)
    keyLight.position.set(4.5, 5.2, 6.8)
    scene.add(keyLight)

    const cyanRimLight = new THREE.PointLight(0x00e5ff, 0.0, 18)
    cyanRimLight.position.set(-4.8, 2.2, 3.6)
    scene.add(cyanRimLight)

    const blueRimLight = new THREE.PointLight(0x3b82f6, 0.0, 18)
    blueRimLight.position.set(4.6, -2.4, 3.4)
    scene.add(blueRimLight)

    const topSpot = new THREE.PointLight(0xc2e9ff, 0.0, 16)
    topSpot.position.set(0, 4.8, 3.5)
    scene.add(topSpot)

    // Extremely bright pure white internal vault light emerging when the door opens
    const innerVaultLight = new THREE.PointLight(0xffffff, 0.0, 26)
    innerVaultLight.position.set(0, 0, -2.2)
    scene.add(innerVaultLight)

    // --- 1. SURROUNDING INDUSTRIAL WALL & VAULT FRAME ---
    const vaultRoot = new THREE.Group()
    scene.add(vaultRoot)

    // Seamless surrounding industrial steel wall with clean circular vault cutout (no square seams!)
    const wallShape = new THREE.Shape()
    wallShape.moveTo(-12, -8)
    wallShape.lineTo(12, -8)
    wallShape.lineTo(12, 8)
    wallShape.lineTo(-12, 8)
    wallShape.closePath()
    const cutout = new THREE.Path()
    cutout.absarc(0, 0, 2.26, 0, Math.PI * 2, true)
    wallShape.holes.push(cutout)
    const wallGeo = new THREE.ExtrudeGeometry(wallShape, { depth: 0.9, bevelEnabled: false })
    const wallMesh = new THREE.Mesh(wallGeo, darkBulkheadMat)
    wallMesh.position.set(0, 0, -1.0)
    vaultRoot.add(wallMesh)

    // Heavy circular outer frame casing
    const outerFrame = new THREE.Mesh(
      new THREE.TorusGeometry(2.38, 0.28, 18, 72),
      armorSteelMat
    )
    outerFrame.position.set(0, 0, -0.05)
    vaultRoot.add(outerFrame)

    // Inner recessed dark steel sealing ring
    const frameSeal = new THREE.Mesh(
      new THREE.TorusGeometry(2.14, 0.09, 14, 64),
      gunmetalMat
    )
    frameSeal.position.set(0, 0, -0.18)
    vaultRoot.add(frameSeal)

    // Glowing perimeter frame accent strips
    const frameLedRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.58, 0.018, 10, 72),
      cyanGlowMat
    )
    frameLedRing.position.set(0, 0, 0.2)
    vaultRoot.add(frameLedRing)

    // Frame perimeter status bolts (16 static heavy wall rivets)
    const frameBoltGeo = createHexBoltGeometry(0.068, 0.14)
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2
      const fb = new THREE.Mesh(frameBoltGeo, chromeMat)
      fb.rotation.x = Math.PI / 2
      fb.position.set(Math.cos(a) * 2.4, Math.sin(a) * 2.4, 0.22)
      vaultRoot.add(fb)
    }

    // --- 2. INTERNAL GLOWING CHAMBER (BEHIND THE DOOR) ---
    const chamberGroup = new THREE.Group()
    chamberGroup.position.set(0, 0, -2.5)
    vaultRoot.add(chamberGroup)

    // Deep cylindrical chamber tunnel
    const tunnelMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(2.2, 2.2, 4.8, 48, 1, true),
      new THREE.MeshStandardMaterial({
        color: 0x162238,
        metalness: 0.9,
        roughness: 0.3,
        emissive: new THREE.Color(0x0ea5e9),
        emissiveIntensity: 0.35,
        side: THREE.BackSide,
      })
    )
    tunnelMesh.rotation.x = Math.PI / 2
    tunnelMesh.position.set(0, 0, 0.2)
    chamberGroup.add(tunnelMesh)

    // Pure white radiant core portal disk inside chamber
    const whitePortalMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.0,
    })
    const whitePortal = new THREE.Mesh(new THREE.CircleGeometry(2.15, 48), whitePortalMat)
    whitePortal.position.set(0, 0, -1.6)
    chamberGroup.add(whitePortal)

    // Internal rotating turbine rings visible as door swings open
    const chamberRing1 = new THREE.Mesh(
      new THREE.TorusGeometry(1.5, 0.04, 12, 48),
      new THREE.MeshBasicMaterial({ color: 0xe0f8ff })
    )
    chamberRing1.position.set(0, 0, -0.4)
    chamberGroup.add(chamberRing1)

    const chamberRing2 = new THREE.Mesh(
      new THREE.TorusGeometry(1.05, 0.03, 12, 48),
      new THREE.MeshBasicMaterial({ color: 0x7dd3fc })
    )
    chamberRing2.position.set(0, 0, 0.1)
    chamberGroup.add(chamberRing2)

    // Volumetric additive light ray cone blasting forward out of the vault
    const rayMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
    const rayCone = new THREE.Mesh(new THREE.ConeGeometry(4.2, 8.5, 36, 1, true), rayMat)
    rayCone.rotation.x = -Math.PI / 2
    rayCone.position.set(0, 0, 2.2)
    chamberGroup.add(rayCone)

    // Radiant light burst particle stream emerging from inside the vault
    const burstCount = isMobile ? 110 : 200
    const burstPos = new Float32Array(burstCount * 3)
    const burstVel: THREE.Vector3[] = []
    for (let i = 0; i < burstCount; i++) {
      const a = Math.random() * Math.PI * 2
      const r = Math.random() * 1.65
      burstPos[i * 3] = Math.cos(a) * r
      burstPos[i * 3 + 1] = Math.sin(a) * r
      burstPos[i * 3 + 2] = -2.2 + Math.random() * 1.6
      burstVel.push(new THREE.Vector3(Math.cos(a) * 0.015, Math.sin(a) * 0.015, 0.08 + Math.random() * 0.12))
    }
    const burstGeo = new THREE.BufferGeometry()
    burstGeo.setAttribute('position', new THREE.BufferAttribute(burstPos, 3))
    const burstMat = new THREE.PointsMaterial({
      color: 0xe6fbff,
      size: 0.09,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const burstParticles = new THREE.Points(burstGeo, burstMat)
    vaultRoot.add(burstParticles)

    // --- 3. HEAVY HINGE MECHANISM (LEFT SIDE ANCHOR) ---
    const hingeGroup = new THREE.Group()
    hingeGroup.position.set(-2.22, 0, 0.25)
    vaultRoot.add(hingeGroup)

    // Vertical massive steel hinge shaft
    const hingeShaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 2.95, 24),
      chromeMat
    )
    hingeGroup.add(hingeShaft)

    // Top & bottom heavy hinge brackets/knuckles
    ;[-1.1, 0, 1.1].forEach((hy) => {
      const knuckle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.18, 0.34, 24),
        gunmetalMat
      )
      knuckle.position.set(0, hy, 0)
      hingeGroup.add(knuckle)
    })

    // --- 4. MASSIVE HINGED VAULT DOOR PIVOT ---
    // Entire door physically swings open around this left-side hinge axis!
    const doorPivot = new THREE.Group()
    doorPivot.position.set(-2.22, 0, 0.2)
    vaultRoot.add(doorPivot)

    const doorAssembly = new THREE.Group()
    doorAssembly.position.set(2.22, 0, 0) // Centered back at world x = 0
    doorPivot.add(doorAssembly)

    // Vibration jitter sub-group inside doorAssembly
    const doorShakeGroup = new THREE.Group()
    doorAssembly.add(doorShakeGroup)

    // Solid circular heavy armored door slab
    const doorSlab = new THREE.Mesh(
      new THREE.CylinderGeometry(2.08, 2.12, 0.52, 64),
      armorSteelMat
    )
    doorSlab.rotation.x = Math.PI / 2
    doorSlab.position.set(0, 0, -0.18)
    doorShakeGroup.add(doorSlab)

    // Hinge bridge arms physically joining the door edge to the left hinge shaft
    ;[-1.1, 1.1].forEach((hy) => {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.24, 0.24), gunmetalMat)
      arm.position.set(-1.95, hy, 0.08)
      doorShakeGroup.add(arm)
    })

    // --- 5. THREE CONCENTRIC MECHANICAL COUNTER-ROTATING RINGS ---
    const ring1 = new THREE.Group()
    ring1.position.set(0, 0, 0.12)
    const r1Mesh = new THREE.Mesh(new THREE.TorusGeometry(1.78, 0.12, 16, 64), dialMat)
    ring1.add(r1Mesh)
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2
      const lug = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.14), chromeMat)
      lug.position.set(Math.cos(a) * 1.78, Math.sin(a) * 1.78, 0.08)
      lug.rotation.z = a
      ring1.add(lug)
    }
    doorShakeGroup.add(ring1)

    const ring2 = new THREE.Group()
    ring2.position.set(0, 0, 0.16)
    const r2Mesh = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.095, 16, 64), gunmetalMat)
    ring2.add(r2Mesh)
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2
      const tab = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.1), bronzeGearMat)
      tab.position.set(Math.cos(a) * 1.36, Math.sin(a) * 1.36, 0.08)
      tab.rotation.z = a
      ring2.add(tab)
    }
    const r2Led = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.015, 8, 64), blueGlowMat)
    r2Led.position.set(0, 0, 0.09)
    ring2.add(r2Led)
    doorShakeGroup.add(ring2)

    const ring3 = new THREE.Group()
    ring3.position.set(0, 0, 0.22)
    const r3Mesh = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.075, 14, 48), chromeMat)
    ring3.add(r3Mesh)
    const r3Led = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.014, 8, 48), cyanGlowMat)
    r3Led.position.set(0, 0, 0.075)
    ring3.add(r3Led)
    doorShakeGroup.add(ring3)

    // --- 6. 24 INDIVIDUALLY ANIMATED BOLTS & NUTS ---
    const spinningBolts: THREE.Mesh[] = []
    const boltGeo = createHexBoltGeometry(0.056, 0.11)
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2
      const b = new THREE.Mesh(boltGeo, chromeMat)
      b.rotation.x = Math.PI / 2
      b.position.set(Math.cos(a) * 1.96, Math.sin(a) * 1.96, 0.13)
      doorShakeGroup.add(b)
      spinningBolts.push(b)
    }
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8
      const b = new THREE.Mesh(boltGeo, bronzeGearMat)
      b.rotation.x = Math.PI / 2
      b.position.set(Math.cos(a) * 1.06, Math.sin(a) * 1.06, 0.2)
      doorShakeGroup.add(b)
      spinningBolts.push(b)
    }

    // --- 7. 10 INTERCONNECTED 3D MESHING GEARS ---
    const gears: { mesh: THREE.Group; ratio: number }[] = []

    const addGear = (
      x: number,
      y: number,
      z: number,
      outerR: number,
      teeth: number,
      mat: THREE.Material,
      ratio: number,
      depth = 0.1
    ) => {
      const gGroup = new THREE.Group()
      gGroup.position.set(x, y, z)
      const gGeo = createGearGeometry(outerR, outerR * 0.84, teeth, outerR * 0.14, depth, outerR * 0.26)
      const gMesh = new THREE.Mesh(gGeo, mat)
      gGroup.add(gMesh)

      // Center axle nut & pin
      const axle = new THREE.Mesh(new THREE.CylinderGeometry(outerR * 0.18, outerR * 0.18, depth + 0.08, 6), chromeMat)
      axle.rotation.x = Math.PI / 2
      gGroup.add(axle)

      doorShakeGroup.add(gGroup)
      gears.push({ mesh: gGroup, ratio })
    }

    // Inner planetary ring of 4 interlocking gears
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4
      addGear(Math.cos(a) * 1.12, Math.sin(a) * 1.12, 0.19, 0.26, 12, bronzeGearMat, 1.8)
    }
    // Outer meshing secondary gears
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2
      addGear(Math.cos(a) * 1.54, Math.sin(a) * 1.54, 0.17, 0.2, 10, cyanGearMat, -2.6, 0.09)
    }
    // Twin heavy upper/lower torque transfer gears
    addGear(-0.56, 1.52, 0.21, 0.17, 9, chromeMat, 3.1, 0.11)
    addGear(0.56, -1.52, 0.21, 0.17, 9, chromeMat, 3.1, 0.11)

    // --- 8. 8 HEAVY STEEL LOCKING RODS (VISIBLY RETRACTING INTO DOOR) ---
    const lockingRods: { mesh: THREE.Group; dirX: number; dirY: number; baseDist: number }[] = []
    const rodShaftGeo = new THREE.CylinderGeometry(0.082, 0.082, 0.92, 18)
    const rodCollarGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.16, 16)

    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2
      const dx = Math.cos(a)
      const dy = Math.sin(a)
      const rodGroup = new THREE.Group()
      rodGroup.rotation.z = a - Math.PI / 2

      const shaft = new THREE.Mesh(rodShaftGeo, chromeMat)
      rodGroup.add(shaft)

      const collar = new THREE.Mesh(rodCollarGeo, gunmetalMat)
      collar.position.set(0, 0.22, 0)
      rodGroup.add(collar)

      const tipRing = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.012, 8, 20), cyanGlowMat)
      tipRing.rotation.x = Math.PI / 2
      tipRing.position.set(0, 0.42, 0)
      rodGroup.add(tipRing)

      const baseDist = 1.92 // Extended cleanly into outer frame locking pockets
      rodGroup.position.set(dx * baseDist, dy * baseDist, 0.11)
      doorShakeGroup.add(rodGroup)
      lockingRods.push({ mesh: rodGroup, dirX: dx, dirY: dy, baseDist })
    }

    // --- 9. 4 ARTICULATED HYDRAULIC PISTONS ---
    const pistons: { inner: THREE.Mesh; dirX: number; dirY: number }[] = []
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2
      const dx = Math.cos(a)
      const dy = Math.sin(a)
      const pGroup = new THREE.Group()
      pGroup.rotation.z = a - Math.PI / 2
      pGroup.position.set(dx * 0.65, dy * 0.65, 0.26)

      const outerTube = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.62, 16), gunmetalMat)
      pGroup.add(outerTube)

      const innerRod = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.68, 16), chromeMat)
      innerRod.position.set(0, 0.26, 0)
      pGroup.add(innerRod)

      doorShakeGroup.add(pGroup)
      pistons.push({ inner: innerRod, dirX: dx, dirY: dy })
    }

    // --- 10. CENTRAL 8-SPOKE HEAVY BANK-VAULT WHEEL ---
    const wheelGroup = new THREE.Group()
    wheelGroup.position.set(0, 0, 0.46)
    doorShakeGroup.add(wheelGroup)

    // Wheel rim
    const wheelRim = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.068, 18, 48), chromeMat)
    wheelGroup.add(wheelRim)

    // 8 machined spokes with grip ends
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.044, 1.48, 16), chromeMat)
      spoke.rotation.z = a - Math.PI / 2
      wheelGroup.add(spoke)

      const grip = new THREE.Mesh(new THREE.SphereGeometry(0.062, 16, 16), gunmetalMat)
      grip.position.set(Math.cos(a) * 0.78, Math.sin(a) * 0.78, 0)
      wheelGroup.add(grip)
    }

    // Central armored hub & glowing lock core
    const hubCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.24, 32), gunmetalMat)
    hubCyl.rotation.x = Math.PI / 2
    wheelGroup.add(hubCyl)

    const hubCap = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.28, 8), bronzeGearMat)
    hubCap.rotation.x = Math.PI / 2
    wheelGroup.add(hubCap)

    const hubLed = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.015, 10, 32), cyanGlowMat)
    hubLed.position.set(0, 0, 0.145)
    wheelGroup.add(hubLed)

    // Resize listener
    const onResize = () => {
      if (!container) return
      const w = container.clientWidth || window.innerWidth
      const h = container.clientHeight || window.innerHeight
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }
    window.addEventListener('resize', onResize)

    // Subtle mouse parallax while watching the vault
    const mouseTilt = { x: 0, y: 0 }
    const onPointerMove = (e: PointerEvent) => {
      mouseTilt.x = (e.clientX / window.innerWidth - 0.5) * 2
      mouseTilt.y = (e.clientY / window.innerHeight - 0.5) * 2
    }
    window.addEventListener('pointermove', onPointerMove, { passive: true })

    // --- 11. CHOREOGRAPHED 18-STAGE GSAP MECHANICAL OPENING TIMELINE ---
    const state = {
      jitter: 0,
      gearSpin: 0,
      boltSpin: 0,
      rodRetract: 0,
      pistonRetract: 0,
      lightIntensity: 0,
      rayOpacity: 0,
      whiteFlash: 0,
      exposure: 0.25,
      burstActive: 0,
    }

    const tl = gsap.timeline({
      onUpdate: () => {
        const pct = Math.min(100, Math.round(tl.progress() * 100))
        setProgressPct(pct)
        if (progressFillRef.current) {
          progressFillRef.current.style.transform = `scaleX(${Math.max(0.01, tl.progress())})`
        }
        renderer.toneMappingExposure = state.exposure
      },
      onComplete: () => {
        finishIntro()
      },
    })
    timelineRef.current = tl

    // If reduced motion requested, speed through smoothly to reveal portfolio
    if (prefersReducedMotion) {
      tl.timeScale(2.6)
    }

    // Stage 1–2: Subtle lights gradually illuminate the vault (0.0s → 1.4s)
    tl.call(() => setStageLabel('01 // ILLUMINATING VAULT CHAMBER'), [], 0)
    tl.to(state, { exposure: 1.18, duration: 1.5, ease: 'power2.out' }, 0)
    tl.to(keyLight, { intensity: 2.6, duration: 1.4, ease: 'power2.out' }, 0.1)
    tl.to(cyanRimLight, { intensity: 4.5, duration: 1.4, ease: 'power2.out' }, 0.2)
    tl.to(blueRimLight, { intensity: 3.8, duration: 1.4, ease: 'power2.out' }, 0.25)
    tl.to(topSpot, { intensity: 3.5, duration: 1.3, ease: 'power2.out' }, 0.3)
    tl.to(camera.position, { z: baseCamZ, duration: 2.1, ease: 'power2.out' }, 0)

    // Stage 3–4: Micro-vibration + Individual nuts & bolts spinning (1.2s → 2.9s)
    tl.call(() => {
      setStageLabel('02 // UNLOCKING PERIMETER BOLTS')
      vaultAudio.playBoltTick(1.0)
    }, [], 1.2)
    tl.to(state, { jitter: 0.014, duration: 0.45, ease: 'power1.inOut' }, 1.2)
    tl.to(state, { boltSpin: Math.PI * 6, duration: 1.8, ease: 'power2.inOut' }, 1.35)
    spinningBolts.forEach((b, i) => {
      const targetZ = b.position.z + 0.075
      tl.to(b.rotation, { y: Math.PI * (i % 2 === 0 ? 4 : -4), duration: 1.3, ease: 'power2.inOut' }, 1.3 + i * 0.03)
      tl.to(b.position, { z: targetZ, duration: 0.9, ease: 'power2.out' }, 1.45 + i * 0.03)
    })
    tl.call(() => vaultAudio.playBoltTick(1.18), [], 1.6)
    tl.call(() => vaultAudio.playBoltTick(0.92), [], 1.95)
    tl.call(() => vaultAudio.playBoltTick(1.3), [], 2.3)

    // Stage 5–7: Interconnected gears & mechanical shafts engage (2.4s → 5.0s)
    tl.call(() => {
      setStageLabel('03 // ENGAGING INTERLOCKING GEARS')
      vaultAudio.playGearEngage(1.0)
    }, [], 2.45)
    tl.to(state, { gearSpin: 1, duration: 3.1, ease: 'power2.inOut' }, 2.45)
    tl.to(state, { jitter: 0.022, duration: 0.6, ease: 'power1.inOut' }, 2.6)
    tl.call(() => vaultAudio.playGearEngage(1.15), [], 3.2)

    // Stage 8–10: Central wheel accelerates + concentric rings counter-rotate (3.4s → 6.4s)
    tl.call(() => setStageLabel('04 // ROTATING CENTRAL WHEEL & RINGS'), [], 3.4)
    tl.to(wheelGroup.rotation, { z: Math.PI * 3.5, duration: 2.8, ease: 'power3.inOut' }, 3.4)
    tl.to(ring1.rotation, { z: Math.PI * 0.85, duration: 2.5, ease: 'power2.inOut' }, 3.8)
    tl.to(ring2.rotation, { z: -Math.PI * 1.15, duration: 2.5, ease: 'power2.inOut' }, 3.9)
    tl.to(ring3.rotation, { z: Math.PI * 1.6, duration: 2.4, ease: 'power2.inOut' }, 4.0)

    // Stage 11–12: Hydraulic pistons & 8 heavy steel locking rods retract (5.0s → 6.8s)
    tl.call(() => {
      setStageLabel('05 // RETRACTING HYDRAULIC LOCKING RODS')
      vaultAudio.playHydraulicRetract(1.3)
    }, [], 5.1)
    tl.to(state, { rodRetract: 1, pistonRetract: 1, jitter: 0.008, duration: 1.45, ease: 'power3.inOut' }, 5.1)
    tl.to(camera.position, { z: baseCamZ - 0.55, duration: 1.5, ease: 'power2.inOut' }, 5.1)

    // Stage 13–15: Massive vault door physically swings open on its left hinges! (6.5s → 9.1s)
    tl.call(() => {
      setStageLabel('06 // OPENING VAULT DOOR')
      vaultAudio.playDoorSwing(2.2)
    }, [], 6.5)
    tl.to(state, { jitter: 0, duration: 0.25 }, 6.5)
    tl.to(doorPivot.rotation, { y: -Math.PI * 0.64, duration: 2.5, ease: 'power3.inOut' }, 6.55)
    tl.to(chamberRing1.rotation, { z: Math.PI * 2, duration: 2.8, ease: 'none' }, 6.5)
    tl.to(chamberRing2.rotation, { z: -Math.PI * 2.5, duration: 2.8, ease: 'none' }, 6.5)

    // Stage 16–18: Pure white light explodes from inside chamber & transitions cleanly! (7.2s → 9.8s)
    tl.call(() => {
      setStageLabel('07 // ENTERING DIGITAL UNIVERSE')
      vaultAudio.playLightReveal()
    }, [], 7.45)
    tl.to(innerVaultLight, { intensity: 16, duration: 1.8, ease: 'power2.in' }, 7.0)
    tl.to(whitePortalMat, { opacity: 1, duration: 1.5, ease: 'power2.in' }, 7.1)
    tl.to(state, { rayOpacity: 0.72, burstActive: 1, duration: 1.35, ease: 'power2.in' }, 7.3)
    tl.to(burstMat, { opacity: 0.95, duration: 0.7, ease: 'power2.out' }, 7.4)
    tl.to(camera.position, { z: 1.85, x: 0.15, duration: 2.0, ease: 'power3.in' }, 7.45)
    tl.to(state, { whiteFlash: 1, exposure: 2.4, duration: 1.15, ease: 'power2.in' }, 8.35)

    // Render loop
    let rafId = 0
    const clock = new THREE.Clock()

    const animate = () => {
      rafId = requestAnimationFrame(animate)
      const elapsed = clock.getElapsedTime()

      // Mechanical vibration during unlocking
      if (state.jitter > 0.001) {
        doorShakeGroup.position.x = (Math.random() - 0.5) * state.jitter
        doorShakeGroup.position.y = (Math.random() - 0.5) * state.jitter
      } else {
        doorShakeGroup.position.set(0, 0, 0)
      }

      // Interconnected meshing gear rotation ratios
      gears.forEach((g) => {
        g.mesh.rotation.z = state.gearSpin * Math.PI * 2.2 * g.ratio
      })

      // Locking rods retract smoothly inward toward door hub
      lockingRods.forEach((rod) => {
        const dist = rod.baseDist - state.rodRetract * 0.68
        rod.mesh.position.x = rod.dirX * dist
        rod.mesh.position.y = rod.dirY * dist
      })

      // Hydraulic pistons contract inside cylinders
      pistons.forEach((p) => {
        p.inner.position.y = 0.26 - state.pistonRetract * 0.28
      })

      // Volumetric god rays & emerging particle burst
      rayMat.opacity = state.rayOpacity
      if (state.burstActive > 0.01) {
        const attr = burstGeo.getAttribute('position') as THREE.BufferAttribute
        const arr = attr.array as Float32Array
        for (let i = 0; i < burstCount; i++) {
          const i3 = i * 3
          arr[i3] += burstVel[i].x * state.burstActive
          arr[i3 + 1] += burstVel[i].y * state.burstActive
          arr[i3 + 2] += burstVel[i].z * state.burstActive
          if (arr[i3 + 2] > 5.5) arr[i3 + 2] = -2.2
        }
        attr.needsUpdate = true
      }

      // Pure white light flash overlay synced to GSAP
      if (lightOverlayRef.current) {
        lightOverlayRef.current.style.opacity = String(state.whiteFlash)
      }

      // Subtle mouse parallax on vault view
      if (!prefersReducedMotion && state.whiteFlash < 0.6) {
        vaultRoot.rotation.y += (mouseTilt.x * 0.06 - vaultRoot.rotation.y) * 0.05
        vaultRoot.rotation.x += (mouseTilt.y * 0.04 - vaultRoot.rotation.x) * 0.05
      }

      // Gentle breathing glow on LED rings
      frameLedRing.scale.setScalar(1 + Math.sin(elapsed * 2.4) * 0.004)

      renderer.render(scene, camera)
    }
    animate()

    return () => {
      cancelAnimationFrame(rafId)
      tl.kill()
      window.removeEventListener('resize', onResize)
      window.removeEventListener('pointermove', onPointerMove)
      albedoMap.dispose()
      bumpMap.dispose()
      dialTex.dispose()
      armorSteelMat.dispose()
      darkBulkheadMat.dispose()
      chromeMat.dispose()
      gunmetalMat.dispose()
      bronzeGearMat.dispose()
      cyanGearMat.dispose()
      dialMat.dispose()
      burstGeo.dispose()
      burstMat.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [finishIntro])

  return (
    <div
      className={`fixed inset-0 z-50 overflow-hidden bg-[#020409] select-none transition-opacity duration-500 ${
        entering ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* 3D Mechanical Vault Door Canvas (clicking enables muted audio cleanly on first gesture) */}
      <div
        ref={containerRef}
        onClick={() => {
          if (muted) {
            setMuted(false)
            vaultAudio.setMuted(false)
          }
        }}
        className="absolute inset-0"
      />

      {/* Fallback if WebGL unavailable */}
      {webglFailed && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#04070f] p-8 text-center">
          <p className="font-display text-2xl font-bold tracking-wider text-cyan-300">
            SRUJAN BHARADWAJ S
          </p>
          <p className="mt-2 max-w-md text-sm text-slate-400">
            WebGL 3D rendering is unavailable in this browser context.
          </p>
          <button
            type="button"
            onClick={finishIntro}
            className="mt-6 rounded-full border border-cyan-400/50 bg-cyan-400/15 px-7 py-3 font-mono-tech text-xs font-semibold tracking-[0.2em] text-cyan-200 transition hover:bg-cyan-400/25"
          >
            ENTER PORTFOLIO
          </button>
        </div>
      )}

      {/* Pure White Light Explosion Overlay */}
      <div
        ref={lightOverlayRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,#ffffff_0%,#e8fbff_45%,#bae6fd_100%)] opacity-0"
      />

      {/* Top HUD */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between px-5 py-5 sm:px-8">
        <div className="flex items-center gap-3">
          <span className="h-2.5 w-2.5 rounded-full bg-cyan-400 shadow-[0_0_14px_#00e5ff]" />
          <div className="leading-none">
            <p className="font-display text-xs font-bold tracking-[0.22em] text-white sm:text-sm">
              SRUJAN BHARADWAJ S
            </p>
            <p className="mt-1 font-mono-tech text-[10px] tracking-[0.18em] text-cyan-300/85">
              VAULT ACCESS // AI &amp; CSE
            </p>
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={muted ? 'Enable mechanical sound effects' : 'Mute sound effects'}
            className="flex h-10 items-center gap-2 rounded-full border border-white/15 bg-[#070e1c]/80 px-3.5 font-mono-tech text-[10px] tracking-[0.14em] text-slate-200 backdrop-blur-md transition hover:border-cyan-400/60 hover:text-cyan-200"
          >
            {muted ? <VolumeX className="h-4 w-4 text-slate-400" /> : <Volume2 className="h-4 w-4 text-cyan-300" />}
            <span className="hidden sm:inline">{muted ? 'SOUND OFF' : 'SOUND ON'}</span>
          </button>

          <button
            type="button"
            onClick={handleReplaySequence}
            aria-label="Replay vault opening animation"
            className="hidden h-10 items-center gap-1.5 rounded-full border border-white/15 bg-[#070e1c]/80 px-3.5 font-mono-tech text-[10px] tracking-[0.14em] text-slate-300 backdrop-blur-md transition hover:border-cyan-400/50 hover:text-cyan-200 md:flex"
          >
            <Play className="h-3.5 w-3.5" />
            <span>RESTART</span>
          </button>

          <button
            type="button"
            onClick={finishIntro}
            className="flex h-10 items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-500/15 px-4 font-mono-tech text-[11px] font-semibold tracking-[0.15em] text-cyan-100 backdrop-blur-md transition hover:border-cyan-300 hover:bg-cyan-400/25"
          >
            <span>SKIP INTRO</span>
            <FastForward className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Bottom Mechanical Sequence Telemetry */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center gap-3 bg-gradient-to-t from-[#020409] via-[#020409]/75 to-transparent px-6 pb-6 pt-16 sm:pb-8">
        <div className="flex items-center gap-3 font-mono-tech text-[11px] tracking-[0.2em] text-cyan-200 sm:text-xs">
          <span>{stageLabel}</span>
          <span className="text-slate-500">•</span>
          <span className="text-white">{progressPct}%</span>
        </div>

        <div className="relative h-1 w-60 overflow-hidden rounded-full bg-white/15 sm:w-80">
          <div
            ref={progressFillRef}
            className="h-full w-full origin-left bg-gradient-to-r from-blue-500 via-cyan-300 to-white shadow-[0_0_16px_rgba(0,229,255,0.8)]"
            style={{ transform: 'scaleX(0.01)' }}
          />
        </div>

        <p className="font-mono-tech text-[10px] tracking-[0.18em] text-slate-400">
          MASSIVE MECHANICAL VAULT DOOR · PROCEDURAL 3D TIMELINE
        </p>

        {muted && (
          <button
            type="button"
            onClick={handleEnableSoundAndRestart}
            className="pointer-events-auto mt-1 inline-flex items-center gap-2 rounded-full border border-cyan-400/50 bg-cyan-500/15 px-4 py-1.5 font-mono-tech text-[10px] font-semibold tracking-[0.16em] text-cyan-200 backdrop-blur-md transition hover:border-cyan-300 hover:bg-cyan-400/25"
          >
            <Volume2 className="h-3.5 w-3.5" />
            <span>CLICK TO ENABLE MECHANICAL SOUND</span>
          </button>
        )}
      </div>
    </div>
  )
}
