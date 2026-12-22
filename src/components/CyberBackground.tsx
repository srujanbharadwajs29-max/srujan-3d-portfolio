import { useEffect, useRef } from 'react'
import * as THREE from 'three'

/**
 * Multi-layered futuristic 3D digital universe background revealed after the vault opens.
 * Features scroll-driven 3D camera flight, receding cybernetic circuit grid floor,
 * cursor-reactive neural node constellation, floating architectural rings, and light streaks.
 */
export function CyberBackground() {
  const mountRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = mountRef.current
    if (!container) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const isMobile = window.innerWidth < 768

    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(0x03060e, 0.036)

    const camera = new THREE.PerspectiveCamera(
      56,
      window.innerWidth / window.innerHeight,
      0.1,
      120
    )
    camera.position.set(0, 1.4, 15)

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      })
    } catch {
      return
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.25 : 1.75))
    renderer.setSize(window.innerWidth, window.innerHeight)
    renderer.setClearColor(0x03060e, 1)
    container.appendChild(renderer.domElement)

    // 1. Perspective cybernetic floor grid receding into horizon
    const gridHelper = new THREE.GridHelper(90, 48, 0x00d8ff, 0x0e2a4a)
    gridHelper.position.set(0, -6.5, -18)
    const gridMats = Array.isArray(gridHelper.material) ? gridHelper.material : [gridHelper.material]
    gridMats.forEach((m) => {
      m.transparent = true
      m.opacity = 0.22
    })
    scene.add(gridHelper)

    // 2. Neural particle cloud reacting softly to pointer movement
    const particleCount = isMobile ? 120 : 240
    const positions = new Float32Array(particleCount * 3)
    const colors = new Float32Array(particleCount * 3)
    const velocities: THREE.Vector3[] = []

    const cyan = new THREE.Color(0x00e5ff)
    const blue = new THREE.Color(0x3b82f6)
    const purple = new THREE.Color(0xa855f7)
    const mint = new THREE.Color(0x00f5a0)

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3
      positions[i3] = (Math.random() - 0.5) * 40
      positions[i3 + 1] = (Math.random() - 0.5) * 32
      positions[i3 + 2] = (Math.random() - 0.5) * 30 - 8

      const c = i % 4 === 0 ? cyan : i % 4 === 1 ? blue : i % 4 === 2 ? purple : mint
      colors[i3] = c.r
      colors[i3 + 1] = c.g
      colors[i3 + 2] = c.b

      velocities.push(
        new THREE.Vector3(
          (Math.random() - 0.5) * 0.008,
          (Math.random() - 0.5) * 0.008,
          (Math.random() - 0.5) * 0.005
        )
      )
    }

    const pGeo = new THREE.BufferGeometry()
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    pGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    const pMat = new THREE.PointsMaterial({
      size: 0.12,
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const points = new THREE.Points(pGeo, pMat)
    scene.add(points)

    // 3. Synaptic constellation lines linking nearby neural nodes
    const lineCoords: number[] = []
    for (let i = 0; i < particleCount; i++) {
      for (let j = i + 1; j < particleCount; j++) {
        const dx = positions[i * 3] - positions[j * 3]
        const dy = positions[i * 3 + 1] - positions[j * 3 + 1]
        const dz = positions[i * 3 + 2] - positions[j * 3 + 2]
        if (dx * dx + dy * dy + dz * dz < 19 && lineCoords.length < 5200) {
          lineCoords.push(
            positions[i * 3],
            positions[i * 3 + 1],
            positions[i * 3 + 2],
            positions[j * 3],
            positions[j * 3 + 1],
            positions[j * 3 + 2]
          )
        }
      }
    }
    const lineGeo = new THREE.BufferGeometry()
    lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(lineCoords, 3))
    const lineMat = new THREE.LineBasicMaterial({
      color: 0x00d9ff,
      transparent: true,
      opacity: 0.065,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const lines = new THREE.LineSegments(lineGeo, lineMat)
    scene.add(lines)

    // 4. Floating futuristic architectural monolith rings & subtle rotating 3D tech gears
    const ringGroup = new THREE.Group()
    const ringConfigs = [
      { r: 8.5, x: -11, y: 2.5, z: -12, color: 0x00e5ff, opacity: 0.1 },
      { r: 6.2, x: 12, y: -1.5, z: -16, color: 0xa855f7, opacity: 0.11 },
      { r: 10.5, x: 0, y: -3.2, z: -26, color: 0x3b82f6, opacity: 0.08 },
    ]
    ringConfigs.forEach((cfg) => {
      const geo = new THREE.TorusGeometry(cfg.r, 0.055, 10, 80)
      const mat = new THREE.MeshBasicMaterial({
        color: cfg.color,
        transparent: true,
        opacity: cfg.opacity,
      })
      const mesh = new THREE.Mesh(geo, mat)
      mesh.position.set(cfg.x, cfg.y, cfg.z)
      mesh.rotation.x = Math.PI * 0.25
      ringGroup.add(mesh)
    })

    // Subtle floating 3D metallic wireframe icosahedron drones in the background
    const bgDroneGeo = new THREE.OctahedronGeometry(1.4, 0)
    const bgDroneMat1 = new THREE.MeshBasicMaterial({
      color: 0x00e5ff,
      wireframe: true,
      transparent: true,
      opacity: 0.12,
    })
    const bgDroneMat2 = new THREE.MeshBasicMaterial({
      color: 0xa855f7,
      wireframe: true,
      transparent: true,
      opacity: 0.13,
    })
    const bgDrone1 = new THREE.Mesh(bgDroneGeo, bgDroneMat1)
    bgDrone1.position.set(-9.5, 4.2, -10)
    ringGroup.add(bgDrone1)
    const bgDrone2 = new THREE.Mesh(bgDroneGeo, bgDroneMat2)
    bgDrone2.position.set(10.5, -2.8, -12)
    ringGroup.add(bgDrone2)

    scene.add(ringGroup)

    // 5. Flowing energy light curves along outer flanks
    const curveGroup = new THREE.Group()
    const splines = [
      { sign: -1, color: 0x00e5ff, z: -8 },
      { sign: 1, color: 0xa855f7, z: -10 },
      { sign: -1, color: 0x3b82f6, z: -16 },
      { sign: 1, color: 0x00f5a0, z: -18 },
    ]
    splines.forEach((cfg, idx) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(cfg.sign * (12 + idx * 1.4), -13, cfg.z),
        new THREE.Vector3(cfg.sign * (6.8 + idx * 1.1), -4, cfg.z + 2.5),
        new THREE.Vector3(cfg.sign * (9.2 + idx * 0.8), 4.5, cfg.z + 1.5),
        new THREE.Vector3(cfg.sign * (14 + idx), 14, cfg.z - 2),
      ])
      const tGeo = new THREE.TubeGeometry(curve, 64, 0.03, 6, false)
      const tMat = new THREE.MeshBasicMaterial({
        color: cfg.color,
        transparent: true,
        opacity: 0.16,
      })
      curveGroup.add(new THREE.Mesh(tGeo, tMat))
    })
    scene.add(curveGroup)

    // Pointer & scroll tracking
    const targetPointer = { x: 0, y: 0 }
    const smoothPointer = { x: 0, y: 0 }
    let scrollNorm = 0

    const onPointerMove = (e: PointerEvent) => {
      targetPointer.x = (e.clientX / window.innerWidth - 0.5) * 2
      targetPointer.y = (e.clientY / window.innerHeight - 0.5) * 2
    }
    const onScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      scrollNorm = window.scrollY / maxScroll
    }
    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight
      camera.updateProjectionMatrix()
      renderer.setSize(window.innerWidth, window.innerHeight)
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)

    let rafId = 0
    const clock = new THREE.Clock()

    const animate = () => {
      rafId = requestAnimationFrame(animate)
      const elapsed = clock.getElapsedTime()

      smoothPointer.x += (targetPointer.x - smoothPointer.x) * 0.045
      smoothPointer.y += (targetPointer.y - smoothPointer.y) * 0.045

      if (!prefersReducedMotion) {
        const attr = pGeo.getAttribute('position') as THREE.BufferAttribute
        const arr = attr.array as Float32Array
        for (let i = 0; i < particleCount; i++) {
          const i3 = i * 3
          arr[i3] += velocities[i].x
          arr[i3 + 1] += velocities[i].y
          arr[i3 + 2] += velocities[i].z
          if (arr[i3] > 20) arr[i3] = -20
          if (arr[i3] < -20) arr[i3] = 20
          if (arr[i3 + 1] > 16) arr[i3 + 1] = -16
          if (arr[i3 + 1] < -16) arr[i3 + 1] = 16
        }
        attr.needsUpdate = true

        points.rotation.y = elapsed * 0.012
        lines.rotation.y = elapsed * 0.012
        ringGroup.children.forEach((child, i) => {
          child.rotation.z = elapsed * (0.05 + i * 0.025) * (i % 2 === 0 ? 1 : -1)
        })
        curveGroup.rotation.z = Math.sin(elapsed * 0.14) * 0.03
        // Subtle forward gliding motion on cyber floor grid
        gridHelper.position.z = -18 + ((elapsed * 0.9) % 1.875)
      }

      // Smooth scroll-driven 3D camera flight through the universe
      camera.position.x = smoothPointer.x * 1.45
      camera.position.y = 1.4 - smoothPointer.y * 0.85 - scrollNorm * 3.8
      camera.position.z = 15 - scrollNorm * 5.2
      camera.lookAt(smoothPointer.x * 0.4, -scrollNorm * 2.2, -10)

      renderer.render(scene, camera)
    }
    animate()

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      pGeo.dispose()
      pMat.dispose()
      lineGeo.dispose()
      lineMat.dispose()
      ringGroup.children.forEach((c) => {
        if (c instanceof THREE.Mesh) {
          c.geometry.dispose()
          if (c.material instanceof THREE.Material) c.material.dispose()
        }
      })
      curveGroup.children.forEach((c) => {
        if (c instanceof THREE.Mesh) {
          c.geometry.dispose()
          if (c.material instanceof THREE.Material) c.material.dispose()
        }
      })
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [])

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none no-print"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_18%_12%,rgba(0,229,255,0.12),transparent_48%),radial-gradient(ellipse_at_84%_22%,rgba(59,130,246,0.11),transparent_48%),radial-gradient(ellipse_at_55%_86%,rgba(168,85,247,0.1),transparent_52%)]" />
    </div>
  )
}
