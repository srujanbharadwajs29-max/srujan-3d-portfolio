import { useCallback, useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { Flame, RotateCcw, Swords } from 'lucide-react'
import { vaultAudio } from '../utils/vaultAudio'
import {
  applyStudioEnvironment,
  createArmorPlateTextures,
  createBeveledPlate,
  createCarbonFiberTexture,
} from '../utils/mechMaterials'

const BATTLE_DURATION = 2.4 // seconds (~2 second epic clash as requested!)

/**
 * Interactive 3D battle arena inside the WHO I AM (#about) section where
 * KUKA-X6 (left, high-energy welding laser) clashes against VALKYRIE-01
 * (right, pressurized volumetric cyan-white mist spray cannon) for ~2.4 seconds
 * automatically whenever the visitor scrolls down to the About section.
 */
export function MechBattleArena() {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const canvasHostRef = useRef<HTMLDivElement>(null)
  const battleStartRef = useRef<number | null>(null)
  const hasAutoPlayedRef = useRef(false)
  const [status, setStatus] = useState<'idle' | 'clashing' | 'done'>('idle')

  const triggerBattle = useCallback(() => {
    battleStartRef.current = performance.now()
    setStatus('clashing')
    if (!vaultAudio.isMuted()) {
      vaultAudio.playBattleClash(2.1)
    }
  }, [])

  // Auto-trigger battle once when visitor scrolls down to #about
  useEffect(() => {
    const el = wrapperRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAutoPlayedRef.current) {
          hasAutoPlayedRef.current = true
          // Tiny breath so the user sees the arena before beams erupt
          window.setTimeout(() => {
            triggerBattle()
          }, 180)
        }
      },
      { threshold: 0.35 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [triggerBattle])

  useEffect(() => {
    const host = canvasHostRef.current
    if (!host) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let inView = true
    const visObserver = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting
      },
      { threshold: 0.04 }
    )
    visObserver.observe(host)

    const w = host.clientWidth || 960
    const h = host.clientHeight || 270

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 50)
    camera.position.set(0, 0.55, 8.2)
    camera.lookAt(0, 0.25, 0)

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      })
    } catch {
      visObserver.disconnect()
      return
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
    renderer.setSize(w, h)
    renderer.setClearColor(0x000000, 0)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.2
    host.appendChild(renderer.domElement)

    const envTex = applyStudioEnvironment(renderer, scene)
    const { albedoMap: armorMap, bumpMap: armorBump } = createArmorPlateTextures()
    const carbonTex = createCarbonFiberTexture()

    // Studio & Arena Lights
    scene.add(new THREE.AmbientLight(0x7090b8, 0.4))
    const key = new THREE.DirectionalLight(0xf0f8ff, 2.2)
    key.position.set(0, 6, 6)
    scene.add(key)
    const orangeLight = new THREE.PointLight(0xff7b2e, 0.0, 12)
    orangeLight.position.set(-1.6, 0.45, 0.8)
    scene.add(orangeLight)
    const cyanLight = new THREE.PointLight(0x00f0ff, 0.0, 12)
    cyanLight.position.set(1.6, 0.45, 0.8)
    scene.add(cyanLight)
    const clashLight = new THREE.PointLight(0xffffff, 0.0, 10)
    clashLight.position.set(0, 0.5, 0.8)
    scene.add(clashLight)

    // Materials
    const titaniumMat = new THREE.MeshStandardMaterial({
      map: armorMap,
      bumpMap: armorBump,
      bumpScale: 0.02,
      color: 0xd0dce8,
      metalness: 0.8,
      roughness: 0.25,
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
      color: 0x243040,
      metalness: 0.9,
      roughness: 0.28,
    })
    const copperMat = new THREE.MeshStandardMaterial({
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
    const orangeGlowMat = new THREE.MeshBasicMaterial({ color: 0xff8c42 })
    const purpleGlowMat = new THREE.MeshBasicMaterial({ color: 0xc084fc })

    const arenaRoot = new THREE.Group()
    scene.add(arenaRoot)

    // Subtle Arena Floor Energy Grid
    const floorGrid = new THREE.GridHelper(12, 18, 0x00d8ff, 0x102844)
    floorGrid.position.y = -1.15
    const gMats = Array.isArray(floorGrid.material) ? floorGrid.material : [floorGrid.material]
    gMats.forEach((m) => {
      m.transparent = true
      m.opacity = 0.28
    })
    arenaRoot.add(floorGrid)

    // ============================================================
    // LEFT FIGHTER: KUKA-X6 (Industrial Manipulator w/ Welding Laser)
    // ============================================================
    const kukaRoot = new THREE.Group()
    kukaRoot.position.set(-2.95, -1.15, 0)
    arenaRoot.add(kukaRoot)

    const kBase = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.95, 0.26, 8), gunmetalMat)
    kBase.position.y = 0.13
    kukaRoot.add(kBase)

    const kBaseLed = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.02, 8, 40), orangeGlowMat)
    kBaseLed.rotation.x = Math.PI / 2
    kBaseLed.position.y = 0.27
    kukaRoot.add(kBaseLed)

    const kTurret = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.62, 0.44, 8), titaniumMat)
    kTurret.position.y = 0.48
    kukaRoot.add(kTurret)

    const kShoulder = new THREE.Group()
    kShoulder.position.set(0, 0.72, 0)
    kukaRoot.add(kShoulder)

    const kBoom = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.38, 0.3), titaniumMat)
    kBoom.position.set(0, 0.68, 0)
    kShoulder.add(kBoom)

    const kPiston = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.95, 12), copperMat)
    kPiston.position.set(0.24, 0.56, 0.1)
    kShoulder.add(kPiston)

    const kElbow = new THREE.Group()
    kElbow.position.set(0, 1.38, 0)
    kShoulder.add(kElbow)

    const kElbowDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.52, 20), darkArmorMat)
    kElbowDrum.rotation.x = Math.PI / 2
    kElbow.add(kElbowDrum)

    const kForearm = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.26, 0.26), titaniumMat)
    kForearm.position.set(0.56, 0, 0)
    kElbow.add(kForearm)

    const kNozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.26, 12), chromeMat)
    kNozzle.rotation.z = Math.PI / 2
    kNozzle.position.set(1.22, 0, 0)
    kElbow.add(kNozzle)

    const kEmitterCore = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 16), orangeGlowMat)
    kEmitterCore.position.set(1.36, 0, 0)
    kElbow.add(kEmitterCore)

    // Initial ready pose aimed right toward VALKYRIE-01
    kShoulder.rotation.z = 0.26
    kElbow.rotation.z = -0.36

    // ============================================================
    // RIGHT FIGHTER: VALKYRIE-01 (Humanoid Mech w/ Mist Spray Cannon)
    // ============================================================
    const valRoot = new THREE.Group()
    valRoot.position.set(2.95, 0.18, 0)
    valRoot.rotation.y = -0.58 // Angled aggressively facing left toward KUKA-X6!
    arenaRoot.add(valRoot)

    const valTorsoGeo = createBeveledPlate(
      [
        [-0.7, 0.4],
        [0.7, 0.4],
        [0.58, -0.22],
        [0.34, -0.48],
        [-0.34, -0.48],
        [-0.58, -0.22],
      ],
      0.48,
      0.035
    )
    valRoot.add(new THREE.Mesh(valTorsoGeo, titaniumMat))

    const valReactor = new THREE.Group()
    valReactor.position.set(0, 0.04, 0.28)
    const valRing = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.028, 10, 6), chromeMat)
    valReactor.add(valRing)
    valReactor.add(new THREE.Mesh(new THREE.CircleGeometry(0.16, 16), cyanGlowMat))
    valRoot.add(valReactor)

    const valSpine = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.22, 0.65, 8), darkArmorMat)
    valSpine.position.y = -0.68
    valRoot.add(valSpine)

    // Head facing KUKA-X6
    const valHead = new THREE.Group()
    valHead.position.set(0, 0.84, 0.04)
    valRoot.add(valHead)
    const headGeo = createBeveledPlate(
      [
        [-0.34, 0.34],
        [0.34, 0.34],
        [0.44, 0.04],
        [0.26, -0.28],
        [0, -0.34],
        [-0.26, -0.28],
        [-0.44, 0.04],
      ],
      0.56,
      0.035
    )
    valHead.add(new THREE.Mesh(headGeo, titaniumMat))
    const valVisor = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.18, 0.22), visorMat)
    valVisor.position.set(0, 0.04, 0.24)
    valHead.add(valVisor)
    const opticCenter = new THREE.Mesh(new THREE.CircleGeometry(0.052, 16), cyanGlowMat)
    opticCenter.position.set(0, 0.04, 0.355)
    valHead.add(opticCenter)
    const opticLeft = new THREE.Mesh(new THREE.CircleGeometry(0.036, 16), purpleGlowMat)
    opticLeft.position.set(-0.18, 0.04, 0.355)
    valHead.add(opticLeft)
    const opticRight = new THREE.Mesh(new THREE.CircleGeometry(0.036, 16), purpleGlowMat)
    opticRight.position.set(0.18, 0.04, 0.355)
    valHead.add(opticRight)

    // Valkyrie Spray Cannon Arm (left arm aimed straight across at KUKA-X6)
    const valArmPivot = new THREE.Group()
    valArmPivot.position.set(-0.78, 0.22, 0.12)
    valRoot.add(valArmPivot)
    const armBeam = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.24, 0.24), titaniumMat)
    armBeam.position.set(-0.48, 0, 0)
    valArmPivot.add(armBeam)
    const sprayNozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.24, 12), chromeMat)
    sprayNozzle.rotation.z = Math.PI / 2
    sprayNozzle.position.set(-1.02, 0, 0)
    valArmPivot.add(sprayNozzle)
    const sprayTip = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 14), cyanGlowMat)
    sprayTip.position.set(-1.14, 0, 0)
    valArmPivot.add(sprayTip)

    // Secondary shoulder shield arm
    const rightShield = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.82, 0.32), darkArmorMat)
    rightShield.position.set(0.84, -0.05, 0)
    rightShield.rotation.z = -0.22
    valRoot.add(rightShield)

    // ============================================================
    // WEAPON BEAMS & CENTER COLLISION EXPLOSION
    // ============================================================
    // KUKA-X6 Concentrated Welding Laser Beam (origin ≈ (-1.35, 0.45, 0) → (0, 0.45, 0))
    const laserMat = new THREE.MeshBasicMaterial({
      color: 0xff8c42,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const laserBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.095, 2.0, 14), laserMat)
    laserBeam.position.set(-0.9, 0.62, 0.05)
    arenaRoot.add(laserBeam)

    const laserCoreMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const laserCore = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.036, 2.0, 10), laserCoreMat)
    laserCore.position.set(-0.9, 0.62, 0.06)
    arenaRoot.add(laserCore)

    // VALKYRIE-01 Pressurized Volumetric Mist Spray Cone (origin ≈ (1.45, 0.44, 0.25) → (0, 0.44, 0.05))
    const sprayMat = new THREE.MeshBasicMaterial({
      color: 0x38f3ff,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
    const sprayCone = new THREE.Mesh(new THREE.ConeGeometry(0.48, 2.1, 24, 1, true), sprayMat)
    sprayCone.position.set(0.95, 0.62, 0.18)
    arenaRoot.add(sprayCone)

    // Soft radial-gradient plasma bloom texture for natural glowing clash flare
    const flareCanvas = document.createElement('canvas')
    flareCanvas.width = 128
    flareCanvas.height = 128
    const fCtx = flareCanvas.getContext('2d')!
    const fGrad = fCtx.createRadialGradient(64, 64, 2, 64, 64, 64)
    fGrad.addColorStop(0, 'rgba(255,255,255,1)')
    fGrad.addColorStop(0.22, 'rgba(180,248,255,0.92)')
    fGrad.addColorStop(0.48, 'rgba(255,150,70,0.45)')
    fGrad.addColorStop(0.75, 'rgba(56,243,255,0.14)')
    fGrad.addColorStop(1, 'rgba(0,0,0,0)')
    fCtx.fillStyle = fGrad
    fCtx.fillRect(0, 0, 128, 128)
    const flareTex = new THREE.CanvasTexture(flareCanvas)

    // Center Impact Feathered Plasma Flare Sprite
    const impactMat = new THREE.SpriteMaterial({
      map: flareTex,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const impactOrb = new THREE.Sprite(impactMat)
    impactOrb.position.set(0, 0.62, 0.14)
    arenaRoot.add(impactOrb)

    const impactRingMat = new THREE.MeshBasicMaterial({
      color: 0x38f3ff,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const impactRing = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.04, 10, 40), impactRingMat)
    impactRing.rotation.y = Math.PI / 2
    impactRing.position.set(0, 0.44, 0.12)
    arenaRoot.add(impactRing)

    // Flying Sparks + Steam Cloud Particles erupting from the clash center!
    const sparkCount = 130
    const sparkPos = new Float32Array(sparkCount * 3)
    const sparkCol = new Float32Array(sparkCount * 3)
    const sparkVel: THREE.Vector3[] = []
    const cyanC = new THREE.Color(0x38f3ff)
    const orangeC = new THREE.Color(0xff8c42)
    const whiteC = new THREE.Color(0xffffff)

    for (let i = 0; i < sparkCount; i++) {
      sparkPos[i * 3] = 0
      sparkPos[i * 3 + 1] = 0.44
      sparkPos[i * 3 + 2] = 0.12
      const pick = i % 3 === 0 ? orangeC : i % 3 === 1 ? cyanC : whiteC
      sparkCol[i * 3] = pick.r
      sparkCol[i * 3 + 1] = pick.g
      sparkCol[i * 3 + 2] = pick.b
      sparkVel.push(
        new THREE.Vector3(
          (Math.random() - 0.5) * 0.16,
          (Math.random() - 0.25) * 0.14,
          (Math.random() - 0.5) * 0.1
        )
      )
    }
    const sparkGeo = new THREE.BufferGeometry()
    sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3))
    sparkGeo.setAttribute('color', new THREE.BufferAttribute(sparkCol, 3))
    const sparkMat = new THREE.PointsMaterial({
      size: 0.12,
      vertexColors: true,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const sparks = new THREE.Points(sparkGeo, sparkMat)
    arenaRoot.add(sparks)

    const onResize = () => {
      if (!host) return
      const cw = host.clientWidth || 960
      const ch = host.clientHeight || 270
      camera.aspect = cw / ch
      camera.updateProjectionMatrix()
      renderer.setSize(cw, ch)
    }
    window.addEventListener('resize', onResize)
    const resizeObs = new ResizeObserver(onResize)
    resizeObs.observe(host)

    let rafId = 0
    const clock = new THREE.Clock()

    const kEmitterWorld = new THREE.Vector3()
    const vEmitterWorld = new THREE.Vector3()
    const clashPoint = new THREE.Vector3(0, 0.62, 0.12)
    const laserDir = new THREE.Vector3()
    const upAxis = new THREE.Vector3(0, 1, 0)

    const animate = () => {
      rafId = requestAnimationFrame(animate)
      if (!inView) return
      const t = clock.getElapsedTime()

      // Subtle idle breathing
      valRoot.position.y = 0.18 + Math.sin(t * 2.1) * 0.06
      valRing.rotation.z += 0.05

      if (battleStartRef.current !== null && !prefersReduced) {
        const elapsed = (performance.now() - battleStartRef.current) / 1000

        if (elapsed >= BATTLE_DURATION) {
          battleStartRef.current = null
          laserMat.opacity = 0
          laserCoreMat.opacity = 0
          sprayMat.opacity = 0
          impactMat.opacity = 0
          impactRingMat.opacity = 0
          sparkMat.opacity = 0
          orangeLight.intensity = 0
          cyanLight.intensity = 0
          clashLight.intensity = 0
          camera.position.set(0, 0.55, 8.2)
          setStatus('done')
        } else {
          // 0.00 → 0.45: Charge & lean in
          // 0.45 → 1.85: Full beam vs pressurized mist clash!
          // 1.85 → 2.40: Shockwave recoil & fade
          const clashing = elapsed >= 0.35 && elapsed <= 1.95
          const charge = Math.min(1, elapsed / 0.45)
          const fadeOut = elapsed > 1.85 ? Math.max(0, 1 - (elapsed - 1.85) / 0.55) : 1
          const clashStrength = clashing ? Math.min(1, (elapsed - 0.35) / 0.18) * fadeOut : 0

          // Weapon beam power & clash flicker
          const flicker = 0.85 + Math.sin(t * 60) * 0.15
          laserMat.opacity = clashStrength * 0.92 * flicker
          laserCoreMat.opacity = clashStrength * 0.95
          sprayMat.opacity = clashStrength * 0.65 * flicker
          impactMat.opacity = clashStrength * 0.95
          impactRingMat.opacity = clashStrength * 0.85

          // Dynamically lock beams straight from EXACT weapon nozzle world positions → clash center!
          arenaRoot.updateMatrixWorld(true)
          kEmitterCore.getWorldPosition(kEmitterWorld)
          sprayTip.getWorldPosition(vEmitterWorld)
          clashPoint.set(
            (kEmitterWorld.x + vEmitterWorld.x) * 0.5,
            (kEmitterWorld.y + vEmitterWorld.y) * 0.5,
            0.12
          )

          // Align KUKA-X6 laser seamlessly from nozzle to clash point
          laserDir.subVectors(clashPoint, kEmitterWorld)
          const lLen = Math.max(0.1, laserDir.length())
          laserBeam.position.copy(kEmitterWorld).addScaledVector(laserDir, 0.5)
          laserBeam.scale.set(1, lLen / 2.0, 1)
          laserBeam.quaternion.setFromUnitVectors(upAxis, laserDir.clone().normalize())
          laserCore.position.copy(laserBeam.position)
          laserCore.scale.copy(laserBeam.scale)
          laserCore.quaternion.copy(laserBeam.quaternion)

          // Align VALKYRIE-01 volumetric spray cone seamlessly from nozzle to clash point
          const sDir = new THREE.Vector3().subVectors(vEmitterWorld, clashPoint)
          const sLen = Math.max(0.1, sDir.length())
          sprayCone.position.copy(clashPoint).addScaledVector(sDir, 0.5)
          sprayCone.scale.set(1, sLen / 2.1, 1)
          sprayCone.quaternion.setFromUnitVectors(upAxis, sDir.clone().normalize())

          impactOrb.position.copy(clashPoint)
          impactRing.position.copy(clashPoint)

          const clashScale = 1.15 + clashStrength * 1.45 + Math.sin(t * 48) * 0.22
          impactOrb.scale.set(clashScale, clashScale, 1)
          impactRing.scale.setScalar(0.75 + ((elapsed * 2.4) % 1) * 1.05)

          // Dynamic arena lighting bursts
          orangeLight.intensity = charge * 5.5 * fadeOut
          cyanLight.intensity = charge * 6.0 * fadeOut
          clashLight.intensity = clashStrength * 10.0

          // Recoil & weapon combat motion
          kShoulder.rotation.z = 0.26 - clashStrength * 0.12 + Math.sin(t * 36) * clashStrength * 0.03
          kElbow.rotation.z = -0.36 + clashStrength * 0.18
          kukaRoot.position.x = -2.95 - clashStrength * 0.18
          valRoot.position.x = 2.95 + clashStrength * 0.2
          valArmPivot.rotation.z = Math.sin(t * 28) * clashStrength * 0.06

          // Intense micro camera shake during beam collision
          camera.position.x = (Math.random() - 0.5) * 0.11 * clashStrength
          camera.position.y = 0.55 + (Math.random() - 0.5) * 0.08 * clashStrength

          // Sparks & mist particles blasting outward from center clash!
          sparkMat.opacity = Math.max(0, Math.min(1, clashStrength * 1.15))
          const posAttr = sparkGeo.getAttribute('position') as THREE.BufferAttribute
          const arr = posAttr.array as Float32Array
          for (let i = 0; i < sparkCount; i++) {
            const i3 = i * 3
            arr[i3] += sparkVel[i].x * (0.4 + clashStrength)
            arr[i3 + 1] += sparkVel[i].y * (0.4 + clashStrength) - 0.0025
            arr[i3 + 2] += sparkVel[i].z
            if (Math.hypot(arr[i3] - clashPoint.x, arr[i3 + 1] - clashPoint.y) > 2.2) {
              arr[i3] = clashPoint.x
              arr[i3 + 1] = clashPoint.y
              arr[i3 + 2] = clashPoint.z
            }
          }
          posAttr.needsUpdate = true
        }
      } else {
        kShoulder.rotation.z += (0.26 - kShoulder.rotation.z) * 0.08
        kElbow.rotation.z += (-0.36 - kElbow.rotation.z) * 0.08
        kukaRoot.position.x += (-2.95 - kukaRoot.position.x) * 0.08
        valRoot.position.x += (2.95 - valRoot.position.x) * 0.08
      }

      renderer.render(scene, camera)
    }
    animate()

    return () => {
      cancelAnimationFrame(rafId)
      visObserver.disconnect()
      resizeObs.disconnect()
      window.removeEventListener('resize', onResize)
      envTex.dispose()
      armorMap.dispose()
      armorBump.dispose()
      carbonTex.dispose()
      flareTex.dispose()
      sparkGeo.dispose()
      sparkMat.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement)
      }
    }
  }, [])

  return (
    <div
      ref={wrapperRef}
      className="glass-panel relative mb-10 overflow-hidden rounded-3xl p-4 sm:p-5"
    >
      {/* Top Versus Header Bar */}
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div className="flex items-center gap-2.5 font-mono-tech text-[10px] font-semibold tracking-[0.18em]">
          <span className="inline-flex items-center gap-1.5 text-orange-300">
            <Flame className="h-3.5 w-3.5" />
            KUKA-X6
          </span>
          <Swords className="h-3.5 w-3.5 text-slate-400" />
          <span className="text-cyan-300">VALKYRIE-01</span>
          <span className="hidden rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[9px] text-slate-300 sm:inline">
            {status === 'clashing' ? 'LASER VS SPRAY CLASH' : '2.4S SHOWDOWN ARENA'}
          </span>
        </div>

        <button
          type="button"
          onClick={triggerBattle}
          disabled={status === 'clashing'}
          className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/40 bg-cyan-500/12 px-3.5 py-1 font-mono-tech text-[10px] font-semibold tracking-[0.14em] text-cyan-200 transition hover:border-cyan-300 hover:bg-cyan-400/22 disabled:opacity-50"
        >
          <RotateCcw className={`h-3 w-3 ${status === 'clashing' ? 'animate-spin' : ''}`} />
          <span>{status === 'clashing' ? 'CLASHING...' : 'REPLAY BATTLE'}</span>
        </button>
      </div>

      {/* Live 3D Battle Canvas */}
      <div
        ref={canvasHostRef}
        className="h-56 w-full sm:h-64 md:h-72"
        aria-label="KUKA-X6 laser versus Valkyrie-01 spray battle clash arena"
      />
    </div>
  )
}
