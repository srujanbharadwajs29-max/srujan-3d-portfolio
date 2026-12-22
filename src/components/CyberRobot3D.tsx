import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { vaultAudio } from '../utils/vaultAudio'
import {
  applyStudioEnvironment,
  createArmorPlateTextures,
  createBeveledPlate,
  createCarbonFiberTexture,
} from '../utils/mechMaterials'

export type RobotVariant = 'hero-robot' | 'robot-arm' | 'drone-fleet' | 'holo-head' | 'mini-bot'

interface CyberRobot3DProps {
  variant: RobotVariant
  className?: string
  interactiveHint?: string
  ariaLabel?: string
  sprayActive?: boolean
  sprayTargetRef?: React.RefObject<{ x: number; y: number } | null>
}

/**
 * Advanced hard-surface Three.js 3D robotics suite using studio IBL reflections
 * (RoomEnvironment), procedural brushed-titanium armor plating, carbon-fiber weave,
 * beveled ExtrudeGeometry plates, hydraulic pistons, braided cables, and real-time
 * cursor tracking + click interactions.
 */
export function CyberRobot3D({
  variant,
  className = 'h-72 w-full',
  interactiveHint,
  ariaLabel,
  sprayActive = false,
  sprayTargetRef,
}: CyberRobot3DProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef(0)
  const sprayActiveRef = useRef(sprayActive)
  const [activePulse, setActivePulse] = useState(false)

  useEffect(() => {
    sprayActiveRef.current = sprayActive
  }, [sprayActive])

  const handleInteract = () => {
    triggerRef.current = performance.now()
    setActivePulse(true)
    if (!vaultAudio.isMuted()) {
      vaultAudio.playRobotChirp()
    }
    window.setTimeout(() => setActivePulse(false), 750)
  }

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let inView = true

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting
      },
      { threshold: 0.04 }
    )
    observer.observe(container)

    const w = container.clientWidth || 320
    const h = container.clientHeight || 280

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 50)
    camera.position.set(
      0,
      variant === 'hero-robot' ? 0.32 : variant === 'robot-arm' ? 0.6 : variant === 'holo-head' ? 0.1 : 0.1,
      variant === 'hero-robot' ? 5.9 : variant === 'drone-fleet' ? 7.9 : variant === 'robot-arm' ? 5.8 : variant === 'holo-head' ? 4.8 : 4.25
    )

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      })
    } catch {
      observer.disconnect()
      return
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
    renderer.setSize(w, h)
    renderer.setClearColor(0x000000, 0)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.18
    container.appendChild(renderer.domElement)

    // True studio IBL reflections for chrome, brushed titanium & visors!
    const envTex = applyStudioEnvironment(renderer, scene)
    const { albedoMap: armorMap, bumpMap: armorBump } = createArmorPlateTextures()
    const carbonTex = createCarbonFiberTexture()

    // Studio Accent Lights
    scene.add(new THREE.AmbientLight(0x6c8bb0, 0.35))
    const keyLight = new THREE.DirectionalLight(0xeef6ff, 2.2)
    keyLight.position.set(3.8, 5.2, 5.0)
    scene.add(keyLight)
    const cyanRim = new THREE.PointLight(0x00e5ff, 5.0, 14)
    cyanRim.position.set(-3.4, 1.8, 2.2)
    scene.add(cyanRim)
    const purpleRim = new THREE.PointLight(0xa855f7, 4.2, 14)
    purpleRim.position.set(3.5, -0.6, 1.8)
    scene.add(purpleRim)

    // Shared Hyper-Realistic PBR Materials
    const titaniumMat = new THREE.MeshStandardMaterial({
      map: armorMap,
      bumpMap: armorBump,
      bumpScale: 0.02,
      color: 0xd0dce8,
      metalness: 0.78,
      roughness: 0.26,
    })
    const darkArmorMat = new THREE.MeshStandardMaterial({
      map: carbonTex,
      color: 0x3b485c,
      metalness: 0.82,
      roughness: 0.34,
    })
    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.98,
      roughness: 0.1,
    })
    const gunmetalMat = new THREE.MeshStandardMaterial({
      color: 0x263142,
      metalness: 0.9,
      roughness: 0.28,
    })
    const copperAccentMat = new THREE.MeshStandardMaterial({
      color: 0xc27b48,
      metalness: 0.94,
      roughness: 0.22,
    })
    const visorMat = new THREE.MeshPhysicalMaterial({
      color: 0x050a14,
      metalness: 0.95,
      roughness: 0.05,
      clearcoat: 1.0,
    })
    const cyanGlowMat = new THREE.MeshBasicMaterial({ color: 0x38f3ff })
    const purpleGlowMat = new THREE.MeshBasicMaterial({ color: 0xc084fc })
    const redStrobeMat = new THREE.MeshBasicMaterial({ color: 0xff4b6e })

    const root = new THREE.Group()
    scene.add(root)

    // Animation hooks
    let headGroup: THREE.Group | null = null
    let torsoGroup: THREE.Group | null = null
    let leftArmGroup: THREE.Group | null = null
    let rightArmGroup: THREE.Group | null = null
    let reactorRotor: THREE.Group | null = null
    let irisRing: THREE.Mesh | null = null
    let scanPlane: THREE.Mesh | null = null
    let baseTurret: THREE.Group | null = null
    let shoulderPivot: THREE.Group | null = null
    let elbowPivot: THREE.Group | null = null
    const jawClaws: { mesh: THREE.Group; angle: number }[] = []
    const drones: { group: THREE.Group; angleOffset: number; radius: number; height: number; rotors: THREE.Object3D[] }[] = []
    const spinItems: THREE.Object3D[] = []

    if (variant === 'hero-robot') {
      // ================================================================
      // VALKYRIE-01 // ADVANCED HARD-SURFACE TACTICAL HUMANOID MECH
      // ================================================================
      torsoGroup = new THREE.Group()
      root.add(torsoGroup)

      // Tapered armored lower spine & segmented carbon abdomen
      for (let i = 0; i < 3; i++) {
        const seg = new THREE.Mesh(
          new THREE.CylinderGeometry(0.46 + i * 0.06, 0.4 + i * 0.05, 0.22, 8),
          darkArmorMat
        )
        seg.rotation.y = Math.PI / 8
        seg.position.set(0, -1.08 + i * 0.24, 0)
        torsoGroup.add(seg)
      }

      // Twin side abdominal chrome hydraulic pistons
      ;([-1, 1] as const).forEach((s) => {
        const pOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.56, 12), gunmetalMat)
        pOuter.position.set(s * 0.52, -0.78, 0.16)
        pOuter.rotation.z = s * 0.14
        torsoGroup!.add(pOuter)
        const pInner = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.72, 12), chromeMat)
        pInner.position.set(s * 0.54, -0.68, 0.16)
        pInner.rotation.z = s * 0.14
        torsoGroup!.add(pInner)
      })

      // Heavy angled upper torso chassis
      const chestCarapaceGeo = createBeveledPlate(
        [
          [-0.86, 0.46],
          [0.86, 0.46],
          [0.72, -0.25],
          [0.42, -0.58],
          [-0.42, -0.58],
          [-0.72, -0.25],
        ],
        0.58,
        0.045
      )
      const chestCarapace = new THREE.Mesh(chestCarapaceGeo, titaniumMat)
      chestCarapace.position.set(0, 0.06, -0.02)
      torsoGroup.add(chestCarapace)

      // Layered angular pectoral armor plates
      ;([-1, 1] as const).forEach((s) => {
        const pecGeo = createBeveledPlate(
          [
            [0.06 * s, 0.36],
            [0.74 * s, 0.42],
            [0.64 * s, -0.06],
            [0.24 * s, -0.22],
          ],
          0.16,
          0.025
        )
        const pec = new THREE.Mesh(pecGeo, gunmetalMat)
        pec.position.set(s * 0.38, 0.14, 0.34)
        torsoGroup!.add(pec)

        // Glowing fiber-optic chest seam strip
        const seam = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.022, 0.02), cyanGlowMat)
        seam.position.set(s * 0.44, 0.3, 0.435)
        seam.rotation.z = s * 0.12
        torsoGroup!.add(seam)

        // Braided power conduit looping from neck to shoulder vent
        const cableCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(s * 0.24, 0.62, 0.1),
          new THREE.Vector3(s * 0.52, 0.58, 0.28),
          new THREE.Vector3(s * 0.84, 0.42, 0.12),
        ])
        torsoGroup!.add(new THREE.Mesh(new THREE.TubeGeometry(cableCurve, 20, 0.032, 8, false), copperAccentMat))
      })

      // Recessed Hexagonal Arc-Reactor Core with spinning turbine blades
      const reactorBezel = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.32, 0.14, 6), chromeMat)
      reactorBezel.rotation.x = Math.PI / 2
      reactorBezel.position.set(0, 0.02, 0.34)
      torsoGroup.add(reactorBezel)

      const reactorWell = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.15, 6), visorMat)
      reactorWell.rotation.x = Math.PI / 2
      reactorWell.position.set(0, 0.02, 0.345)
      torsoGroup.add(reactorWell)

      reactorRotor = new THREE.Group()
      reactorRotor.position.set(0, 0.02, 0.42)
      for (let i = 0; i < 6; i++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.16, 0.02), cyanGlowMat)
        const a = (i / 6) * Math.PI * 2
        blade.position.set(Math.cos(a) * 0.11, Math.sin(a) * 0.11, 0)
        blade.rotation.z = a + 0.5
        reactorRotor.add(blade)
      }
      reactorRotor.add(new THREE.Mesh(new THREE.CircleGeometry(0.065, 16), new THREE.MeshBasicMaterial({ color: 0xffffff })))
      torsoGroup.add(reactorRotor)

      // Articulated Heavy Mech Arms (layered pauldrons + dual-piston biceps + gauntlets)
      const buildMechArm = (s: -1 | 1) => {
        const pivot = new THREE.Group()
        pivot.position.set(s * 1.05, 0.34, 0)

        const jointBall = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.36, 16), gunmetalMat)
        jointBall.rotation.z = Math.PI / 2
        pivot.add(jointBall)

        // Multi-layer angular shoulder pauldron armor
        const pauldronGeo = createBeveledPlate(
          [
            [-0.22, 0.3],
            [0.36, 0.2],
            [0.44, -0.22],
            [-0.14, -0.18],
          ],
          0.54,
          0.03
        )
        const pauldron = new THREE.Mesh(pauldronGeo, titaniumMat)
        pauldron.position.set(s * 0.16, 0.18, 0)
        pauldron.scale.x = s
        pauldron.rotation.z = -s * 0.22
        pivot.add(pauldron)

        const pauldronLed = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.22, 0.42), s === 1 ? cyanGlowMat : purpleGlowMat)
        pauldronLed.position.set(s * 0.41, 0.14, 0)
        pauldronLed.rotation.z = -s * 0.22
        pivot.add(pauldronLed)

        // Bicep frame + exposed chrome hydraulic rod
        const bicep = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.56, 0.26), darkArmorMat)
        bicep.position.set(s * 0.14, -0.34, 0)
        pivot.add(bicep)
        const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.5, 10), chromeMat)
        piston.position.set(s * 0.28, -0.32, 0.12)
        pivot.add(piston)

        // Servo elbow ring
        const elbow = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.32, 16), chromeMat)
        elbow.rotation.z = Math.PI / 2
        elbow.position.set(s * 0.14, -0.66, 0)
        pivot.add(elbow)

        const elbowGlow = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.015, 8, 24), cyanGlowMat)
        elbowGlow.rotation.y = Math.PI / 2
        elbowGlow.position.set(s * 0.305, -0.66, 0)
        pivot.add(elbowGlow)

        // Heavy beveled forearm gauntlet
        const forearm = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.62, 0.32), titaniumMat)
        forearm.position.set(s * 0.16, -0.96, 0.14)
        forearm.rotation.x = -0.45
        pivot.add(forearm)

        const handBlock = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.2, 0.2), gunmetalMat)
        handBlock.position.set(s * 0.16, -1.26, 0.28)
        handBlock.rotation.x = -0.45
        pivot.add(handBlock)

        torsoGroup!.add(pivot)
        return pivot
      }

      leftArmGroup = buildMechArm(-1)
      rightArmGroup = buildMechArm(1)

      // Armored Neck Column + Tendon Struts
      const neckCore = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.26, 0.36, 12), darkArmorMat)
      neckCore.position.set(0, 0.66, -0.02)
      torsoGroup.add(neckCore)
      ;([-1, 1] as const).forEach((s) => {
        const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.38, 10), chromeMat)
        strut.position.set(s * 0.19, 0.64, 0.11)
        strut.rotation.z = s * 0.28
        torsoGroup!.add(strut)
      })

      // === ANGULAR FACETED TACTICAL HELMET HEAD (TRACKS CURSOR!) ===
      headGroup = new THREE.Group()
      headGroup.position.set(0, 1.16, 0.02)
      torsoGroup.add(headGroup)

      const craniumGeo = createBeveledPlate(
        [
          [-0.4, 0.42],
          [0.4, 0.42],
          [0.52, 0.05],
          [0.34, -0.34],
          [0.0, -0.44],
          [-0.34, -0.34],
          [-0.52, 0.05],
        ],
        0.72,
        0.045
      )
      const cranium = new THREE.Mesh(craniumGeo, titaniumMat)
      headGroup.add(cranium)

      // Recessed Glossy Visor Faceplate
      const visorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.24, 0.28), visorMat)
      visorFrame.position.set(0, 0.06, 0.29)
      headGroup.add(visorFrame)

      // Triple glowing tactical optical laser lenses inside visor
      ;[-0.2, 0, 0.2].forEach((ox, idx) => {
        const r = idx === 1 ? 0.062 : 0.042
        const bezel = new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 8, 20), chromeMat)
        bezel.position.set(ox, 0.06, 0.432)
        headGroup!.add(bezel)
        const lens = new THREE.Mesh(
          new THREE.CircleGeometry(r * 0.8, 16),
          idx === 1 ? cyanGlowMat : purpleGlowMat
        )
        lens.position.set(ox, 0.06, 0.435)
        headGroup!.add(lens)
      })

      // Brow ridge armor & angular chin mandible
      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.1, 0.24), gunmetalMat)
      brow.position.set(0, 0.23, 0.34)
      headGroup.add(brow)

      const chinGuard = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.18, 0.26), darkArmorMat)
      chinGuard.position.set(0, -0.22, 0.28)
      headGroup.add(chinGuard)

      // Dual comms antennae fins with glowing telemetry tips
      ;([-1, 1] as const).forEach((s) => {
        const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.16, 8), gunmetalMat)
        pod.rotation.z = Math.PI / 2
        pod.position.set(s * 0.56, 0.04, 0)
        headGroup!.add(pod)

        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.62, 0.12), titaniumMat)
        fin.position.set(s * 0.6, 0.34, -0.06)
        fin.rotation.z = -s * 0.12
        headGroup!.add(fin)

        const tip = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 12), cyanGlowMat)
        tip.position.set(s * 0.64, 0.66, -0.06)
        headGroup!.add(tip)
      })

      // Rotating Holographic Tactical Halo behind mech
      const halo1 = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.02, 10, 64), cyanGlowMat)
      halo1.position.set(0, 0.25, -0.95)
      root.add(halo1)
      spinItems.push(halo1)

      const halo2 = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.015, 8, 64), purpleGlowMat)
      halo2.position.set(0, 0.25, -1.1)
      halo2.rotation.x = 0.32
      root.add(halo2)
      spinItems.push(halo2)
    } else if (variant === 'robot-arm') {
      // ================================================================
      // KUKA-X6 // PRECISION 6-AXIS INDUSTRIAL CNC ROBOTIC MANIPULATOR
      // ================================================================
      const basePlate = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.3, 0.28, 8), gunmetalMat)
      basePlate.position.set(0, -1.42, 0)
      root.add(basePlate)

      // 8 heavy anchor bolts on base flange
      const boltGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.12, 6)
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + Math.PI / 8
        const b = new THREE.Mesh(boltGeo, chromeMat)
        b.position.set(Math.cos(a) * 1.0, -1.24, Math.sin(a) * 1.0)
        root.add(b)
      }

      const baseLed = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.02, 8, 48), cyanGlowMat)
      baseLed.rotation.x = Math.PI / 2
      baseLed.position.set(0, -1.27, 0)
      root.add(baseLed)

      baseTurret = new THREE.Group()
      baseTurret.position.set(0, -1.24, 0)
      root.add(baseTurret)

      const turretHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.78, 0.56, 8), titaniumMat)
      turretHousing.position.set(0, 0.28, 0)
      baseTurret.add(turretHousing)

      // Side cooling fins on turret
      ;([-1, 1] as const).forEach((s) => {
        for (let k = 0; k < 3; k++) {
          const fin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.42), darkArmorMat)
          fin.position.set(s * 0.68, 0.18 + k * 0.11, 0)
          baseTurret!.add(fin)
        }
      })

      shoulderPivot = new THREE.Group()
      shoulderPivot.position.set(0, 0.56, 0)
      baseTurret.add(shoulderPivot)

      const shDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.88, 24), gunmetalMat)
      shDrum.rotation.z = Math.PI / 2
      shoulderPivot.add(shDrum)

      // Twin truss lower boom arms
      ;([-0.24, 0.24] as const).forEach((sx) => {
        const beam = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.68, 0.36), titaniumMat)
        beam.position.set(sx, 0.82, 0)
        shoulderPivot!.add(beam)
      })
      // Exposed twin chrome hydraulic pistons between turret and boom
      ;([-0.38, 0.38] as const).forEach((sx) => {
        const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.9, 12), copperAccentMat)
        cyl.position.set(sx, 0.42, 0.24)
        cyl.rotation.x = 0.22
        shoulderPivot!.add(cyl)
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.25, 12), chromeMat)
        rod.position.set(sx, 0.72, 0.31)
        rod.rotation.x = 0.22
        shoulderPivot!.add(rod)
      })

      elbowPivot = new THREE.Group()
      elbowPivot.position.set(0, 1.68, 0)
      shoulderPivot.add(elbowPivot)

      const elbowDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.74, 24), darkArmorMat)
      elbowDrum.rotation.z = Math.PI / 2
      elbowPivot.add(elbowDrum)

      const elbowLed = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.018, 8, 28), purpleGlowMat)
      elbowLed.rotation.y = Math.PI / 2
      elbowLed.position.set(0.38, 0, 0)
      elbowPivot.add(elbowLed)

      const upperBoom = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.3, 1.38), titaniumMat)
      upperBoom.position.set(0, 0, 0.68)
      elbowPivot.add(upperBoom)

      // Braided cyan power conduit looping over the elbow
      const hoseCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.28, -0.35, -0.18),
        new THREE.Vector3(-0.34, 0.35, 0.05),
        new THREE.Vector3(-0.22, 0.24, 0.78),
      ])
      elbowPivot.add(new THREE.Mesh(new THREE.TubeGeometry(hoseCurve, 24, 0.032, 8, false), cyanGlowMat))

      // 3-axis wrist servo + 3-Jaw Precision Mechanical Gripper
      const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.26, 16), chromeMat)
      wrist.rotation.x = Math.PI / 2
      wrist.position.set(0, 0, 1.42)
      elbowPivot.add(wrist)

      const emitterLens = new THREE.Mesh(new THREE.CircleGeometry(0.085, 16), cyanGlowMat)
      emitterLens.position.set(0, 0, 1.56)
      elbowPivot.add(emitterLens)

      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2
        const jaw = new THREE.Group()
        jaw.rotation.z = a
        jaw.position.set(0, 0, 1.55)
        const finger = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.42), gunmetalMat)
        finger.position.set(0, 0.16, 0.18)
        finger.rotation.x = -0.18
        jaw.add(finger)
        const tip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.16), chromeMat)
        tip.position.set(0, 0.14, 0.42)
        jaw.add(tip)
        elbowPivot.add(jaw)
        jawClaws.push({ mesh: jaw, angle: a })
      }
    } else if (variant === 'drone-fleet') {
      // ================================================================
      // RECON-S3 // STEALTH QUAD-TURBINE AUTONOMOUS DRONE SQUAD
      // ================================================================
      const hub = new THREE.Mesh(new THREE.IcosahedronGeometry(0.76, 1), darkArmorMat)
      root.add(hub)
      spinItems.push(hub)

      const hubRings = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.025, 10, 48), cyanGlowMat)
      hubRings.rotation.x = Math.PI * 0.35
      root.add(hubRings)
      spinItems.push(hubRings)

      const coreGlow = new THREE.Mesh(new THREE.IcosahedronGeometry(0.45, 0), cyanGlowMat)
      root.add(coreGlow)

      for (let i = 0; i < 3; i++) {
        const dg = new THREE.Group()
        // Stealth angular fuselage
        const fusGeo = createBeveledPlate(
          [
            [-0.42, 0.08],
            [0, 0.24],
            [0.42, 0.08],
            [0.24, -0.16],
            [-0.24, -0.16],
          ],
          0.26,
          0.02
        )
        const fus = new THREE.Mesh(fusGeo, titaniumMat)
        fus.rotation.x = Math.PI / 2
        dg.add(fus)

        // Targeting eye pod
        const pod = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 14), i === 0 ? cyanGlowMat : i === 1 ? purpleGlowMat : redStrobeMat)
        pod.position.set(0, -0.02, 0.24)
        dg.add(pod)

        // Twin ducted tilt-rotor turbine pods
        const rotors: THREE.Object3D[] = []
        ;([-1, 1] as const).forEach((s) => {
          const duct = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.036, 10, 24), gunmetalMat)
          duct.rotation.x = Math.PI / 2
          duct.position.set(s * 0.44, 0.02, 0)
          dg.add(duct)

          const turbine = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.015, 0.05), chromeMat)
          turbine.position.set(s * 0.44, 0.025, 0)
          dg.add(turbine)
          rotors.push(turbine)

          const strobe = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), s === 1 ? cyanGlowMat : redStrobeMat)
          strobe.position.set(s * 0.65, 0.04, 0)
          dg.add(strobe)
        })

        root.add(dg)
        drones.push({
          group: dg,
          angleOffset: (i / 3) * Math.PI * 2,
          radius: 1.82,
          height: (i - 1) * 0.48,
          rotors,
        })
      }
    } else if (variant === 'holo-head') {
      // ================================================================
      // SYNAPSE-IX // EXPOSED-CHASSIS CYBERNETIC ANDROID BUST
      // ================================================================
      const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.94, 0.34, 8), gunmetalMat)
      stand.position.set(0, -1.08, 0)
      root.add(stand)

      headGroup = new THREE.Group()
      headGroup.position.set(0, 0.14, 0)
      root.add(headGroup)

      // Inner chrome endoskeleton core + exposed neck cables
      const innerSkull = new THREE.Mesh(new THREE.IcosahedronGeometry(0.64, 1), chromeMat)
      innerSkull.scale.set(0.86, 1.08, 0.92)
      headGroup.add(innerSkull)

      ;([-1, 1] as const).forEach((s) => {
        const plateGeo = createBeveledPlate(
          [
            [0.06 * s, 0.72],
            [0.54 * s, 0.56],
            [0.62 * s, -0.18],
            [0.34 * s, -0.68],
            [0.04 * s, -0.58],
          ],
          0.32,
          0.035
        )
        const plate = new THREE.Mesh(plateGeo, titaniumMat)
        plate.position.set(s * 0.22, 0.08, 0.26)
        plate.rotation.y = s * 0.28
        headGroup!.add(plate)

        // Braided neck tendon cables
        const tendon = new THREE.CatmullRomCurve3([
          new THREE.Vector3(s * 0.24, -0.45, 0.08),
          new THREE.Vector3(s * 0.34, -0.82, 0.24),
          new THREE.Vector3(s * 0.48, -1.08, 0.16),
        ])
        headGroup!.add(new THREE.Mesh(new THREE.TubeGeometry(tendon, 20, 0.036, 8, false), copperAccentMat))
      })

      // Glossy recessed visor + concentric glowing optical iris rings
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.22, 0.2), visorMat)
      visor.position.set(0, 0.12, 0.48)
      headGroup.add(visor)

      ;[-0.22, 0.22].forEach((ox) => {
        const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.012, 8, 24), cyanGlowMat)
        r1.position.set(ox, 0.12, 0.585)
        headGroup!.add(r1)
        const core = new THREE.Mesh(new THREE.CircleGeometry(0.028, 12), new THREE.MeshBasicMaterial({ color: 0xffffff }))
        core.position.set(ox, 0.12, 0.59)
        headGroup!.add(core)
      })

      // Sweeping holographic neural diagnostic scan plane
      scanPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(1.75, 0.045),
        new THREE.MeshBasicMaterial({
          color: 0x38f3ff,
          transparent: true,
          opacity: 0.9,
          side: THREE.DoubleSide,
        })
      )
      scanPlane.position.set(0, 0, 0.66)
      headGroup.add(scanPlane)

      const halo = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.02, 10, 64), purpleGlowMat)
      halo.rotation.x = Math.PI * 0.36
      root.add(halo)
      spinItems.push(halo)
    } else {
      // ================================================================
      // AEGIS-M1 // ARMORED ORBITAL RECON EYE DRONE (OBLIVION / PORTAL)
      // ================================================================
      headGroup = new THREE.Group()
      root.add(headGroup)

      // Dark chrome inner spherical chassis
      const coreSphere = new THREE.Mesh(new THREE.SphereGeometry(0.76, 32, 24), gunmetalMat)
      headGroup.add(coreSphere)

      // Upper & lower split brushed-titanium armor cowling hemispheres
      const topShell = new THREE.Mesh(
        new THREE.SphereGeometry(0.84, 36, 18, 0, Math.PI * 2, 0, Math.PI * 0.4),
        titaniumMat
      )
      topShell.position.y = 0.04
      headGroup.add(topShell)

      const botShell = new THREE.Mesh(
        new THREE.SphereGeometry(0.84, 36, 18, 0, Math.PI * 2, Math.PI * 0.62, Math.PI * 0.38),
        titaniumMat
      )
      botShell.position.y = -0.04
      headGroup.add(botShell)

      // Glowing waist seam line
      const waistLed = new THREE.Mesh(new THREE.TorusGeometry(0.83, 0.016, 8, 48), cyanGlowMat)
      waistLed.rotation.x = Math.PI / 2
      headGroup.add(waistLed)

      // Multi-ring mechanical camera iris aperture facing forward
      const apertureHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.22, 12), chromeMat)
      apertureHousing.rotation.x = Math.PI / 2
      apertureHousing.position.set(0, 0, 0.72)
      headGroup.add(apertureHousing)

      const darkLens = new THREE.Mesh(new THREE.CircleGeometry(0.3, 24), visorMat)
      darkLens.position.set(0, 0, 0.835)
      headGroup.add(darkLens)

      irisRing = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.028, 10, 32), cyanGlowMat)
      irisRing.position.set(0, 0, 0.84)
      headGroup.add(irisRing)

      const pupil = new THREE.Mesh(new THREE.CircleGeometry(0.08, 16), new THREE.MeshBasicMaterial({ color: 0xffffff }))
      pupil.position.set(0, 0, 0.842)
      headGroup.add(pupil)

      // Swept tactical stabilizer fins with glowing micro-thrusters
      const makeFin = (s: -1 | 1) => {
        const g = new THREE.Group()
        g.position.set(s * 0.96, 0, -0.08)
        const finGeo = createBeveledPlate(
          [
            [0, 0.42],
            [0.34 * s, 0.16],
            [0.24 * s, -0.44],
            [0, -0.28],
          ],
          0.12,
          0.018
        )
        const fin = new THREE.Mesh(finGeo, titaniumMat)
        g.add(fin)
        const thruster = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.018, 8, 20), s === 1 ? cyanGlowMat : purpleGlowMat)
        thruster.position.set(s * 0.16, -0.34, 0)
        thruster.rotation.x = Math.PI / 2
        g.add(thruster)
        headGroup!.add(g)
        return g
      }
      leftArmGroup = makeFin(-1)
      rightArmGroup = makeFin(1)
    }

    // Track cursor globally so every mech smoothly aims & locks onto mouse position
    const mouse = { x: 0, y: 0 }
    const smoothMouse = { x: 0, y: 0 }
    const onPointerMove = (e: PointerEvent) => {
      mouse.x = (e.clientX / window.innerWidth - 0.5) * 2
      mouse.y = (e.clientY / window.innerHeight - 0.5) * 2
    }
    window.addEventListener('pointermove', onPointerMove, { passive: true })

    const onResize = () => {
      if (!container) return
      const cw = container.clientWidth || 320
      const ch = container.clientHeight || 280
      camera.aspect = cw / ch
      camera.updateProjectionMatrix()
      renderer.setSize(cw, ch)
    }
    window.addEventListener('resize', onResize)
    const resizeObserver = new ResizeObserver(onResize)
    resizeObserver.observe(container)

    let rafId = 0
    const clock = new THREE.Clock()

    const animate = () => {
      rafId = requestAnimationFrame(animate)
      if (!inView) return
      const t = clock.getElapsedTime()

      const isSpraying = variant === 'hero-robot' && sprayActiveRef.current
      const activeTarget =
        isSpraying && sprayTargetRef?.current ? sprayTargetRef.current : mouse

      smoothMouse.x += (activeTarget.x - smoothMouse.x) * (isSpraying ? 0.16 : 0.08)
      smoothMouse.y += (activeTarget.y - smoothMouse.y) * (isSpraying ? 0.16 : 0.08)

      const sinceClick = (performance.now() - triggerRef.current) / 1000
      const engaged = (sinceClick >= 0 && sinceClick < 1.8) || isSpraying

      if (!prefersReducedMotion) {
        root.position.y = Math.sin(t * 1.6) * 0.075

        if (torsoGroup) {
          torsoGroup.rotation.y += (smoothMouse.x * 0.24 - torsoGroup.rotation.y) * 0.06
        }
        if (headGroup) {
          headGroup.rotation.y += (smoothMouse.x * 0.58 - headGroup.rotation.y) * 0.095
          headGroup.rotation.x += (smoothMouse.y * 0.34 - headGroup.rotation.x) * 0.095
        }
        if (reactorRotor) {
          reactorRotor.rotation.z += engaged ? 0.16 : 0.032
        }
        if (irisRing) {
          const s = engaged ? 1.32 : 0.92 + Math.sin(t * 3.1) * 0.08
          irisRing.scale.set(s, s, 1)
        }
        if (rightArmGroup) {
          const targetZ =
            variant === 'hero-robot'
              ? isSpraying
                ? -1.28 + smoothMouse.y * 0.25
                : engaged
                  ? -1.42 + Math.sin(t * 12) * 0.14
                  : -0.14 + Math.sin(t * 1.9) * 0.06
              : engaged
                ? -0.42
                : Math.sin(t * 2.2) * 0.08
          rightArmGroup.rotation.z += (targetZ - rightArmGroup.rotation.z) * 0.12
        }
        if (leftArmGroup) {
          const targetZ =
            variant === 'hero-robot'
              ? 0.14 - Math.sin(t * 1.9) * 0.06
              : engaged
                ? 0.42
                : -Math.sin(t * 2.2) * 0.08
          leftArmGroup.rotation.z += (targetZ - leftArmGroup.rotation.z) * 0.12
        }
        if (baseTurret && shoulderPivot && elbowPivot) {
          baseTurret.rotation.y += (smoothMouse.x * 0.95 - baseTurret.rotation.y) * 0.065
          shoulderPivot.rotation.x += (-0.34 + smoothMouse.y * 0.32 - shoulderPivot.rotation.x) * 0.065
          elbowPivot.rotation.x += (0.28 + smoothMouse.y * 0.28 - elbowPivot.rotation.x) * 0.08
        }
        jawClaws.forEach((j) => {
          const rad = engaged ? 0.28 : 0.16 + Math.sin(t * 2.6) * 0.03
          j.mesh.position.x = Math.cos(j.angle) * (rad - 0.16)
          j.mesh.position.y = Math.sin(j.angle) * (rad - 0.16)
        })
        drones.forEach((d, idx) => {
          const a = t * 0.72 + d.angleOffset + smoothMouse.x * 0.45
          d.group.position.set(
            Math.cos(a) * d.radius,
            d.height + Math.sin(t * 2.5 + idx) * 0.16 - smoothMouse.y * 0.22,
            Math.sin(a) * d.radius * 0.68
          )
          d.group.lookAt(smoothMouse.x * 3, -smoothMouse.y * 2, 5)
          d.rotors.forEach((r) => {
            r.rotation.y = t * 28
          })
        })
        if (scanPlane) {
          scanPlane.position.y = Math.sin(t * 2.1) * 0.42
        }
        spinItems.forEach((obj, i) => {
          obj.rotation.z += i % 2 === 0 ? 0.01 : -0.008
          obj.rotation.y += i % 2 === 0 ? 0.005 : -0.006
        })
      }

      renderer.render(scene, camera)
    }
    animate()

    return () => {
      cancelAnimationFrame(rafId)
      observer.disconnect()
      resizeObserver.disconnect()
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('resize', onResize)
      envTex.dispose()
      armorMap.dispose()
      armorBump.dispose()
      carbonTex.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [variant, sprayTargetRef])

  return (
    <div
      onClick={handleInteract}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          handleInteract()
        }
      }}
      aria-label={ariaLabel ?? `Advanced 3D mech (${variant}) — click to engage`}
      className={`group relative flex cursor-pointer flex-col items-center overflow-hidden select-none ${className} ${
        activePulse ? 'drop-shadow-[0_0_26px_rgba(0,229,255,0.6)]' : ''
      }`}
    >
      <div ref={containerRef} className="min-h-0 w-full flex-1" />
      {interactiveHint && (
        <span className="pointer-events-none mt-1 whitespace-nowrap rounded-full border border-cyan-400/35 bg-[#050c1a]/88 px-3 py-0.5 font-mono-tech text-[9px] tracking-[0.16em] text-cyan-200/90 backdrop-blur-md transition group-hover:border-cyan-300 group-hover:text-white">
          {activePulse ? 'SYSTEM ENGAGED' : interactiveHint}
        </span>
      )}
    </div>
  )
}
