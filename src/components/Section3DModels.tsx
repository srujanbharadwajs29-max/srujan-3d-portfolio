import { useEffect, useRef } from 'react'
import * as THREE from 'three'

export type SectionModelVariant = 'chip' | 'sphere' | 'skills-orb' | 'prism' | 'beacon'

interface Section3DModelProps {
  variant: SectionModelVariant
  className?: string
}

/**
 * Reusable lightweight interactive Three.js showcase model.
 * Responds smoothly to cursor movement and automatically pauses when scrolled offscreen.
 */
export function Section3DModel({ variant, className = 'h-72 w-full' }: Section3DModelProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let inView = true

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting
      },
      { threshold: 0.05 }
    )
    observer.observe(container)

    const w = container.clientWidth || 320
    const h = container.clientHeight || 280

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 40)
    camera.position.set(0, 0.2, 5.1)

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
    container.appendChild(renderer.domElement)

    // Lighting
    scene.add(new THREE.AmbientLight(0x8bb8e8, 0.7))
    const key = new THREE.DirectionalLight(0xe0f8ff, 2.2)
    key.position.set(4, 4, 5)
    scene.add(key)
    const rim = new THREE.PointLight(0x00e5ff, 3.2, 12)
    rim.position.set(-3, 1.5, 2.5)
    scene.add(rim)
    const purpleRim = new THREE.PointLight(0xa855f7, 2.6, 12)
    purpleRim.position.set(3, -1.5, 1.8)
    scene.add(purpleRim)

    const root = new THREE.Group()
    scene.add(root)

    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xdbeafe,
      metalness: 0.95,
      roughness: 0.16,
    })
    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.9,
      roughness: 0.28,
    })
    const cyanGlowMat = new THREE.MeshBasicMaterial({ color: 0x00e5ff })
    const purpleGlowMat = new THREE.MeshBasicMaterial({ color: 0xa855f7 })
    const mintGlowMat = new THREE.MeshBasicMaterial({ color: 0x00f5a0 })

    // Variant-specific procedural 3D hardware / sci-fi geometry
    const animatedRings: THREE.Object3D[] = []

    if (variant === 'chip') {
      // Hero 3D Metallic AI Processor Chip + Gyroscope Rings
      const pcb = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.16, 2.1), darkMetalMat)
      root.add(pcb)

      const die = new THREE.Mesh(
        new THREE.BoxGeometry(1.12, 0.22, 1.12),
        new THREE.MeshStandardMaterial({
          color: 0x1e293b,
          metalness: 0.92,
          roughness: 0.18,
          emissive: new THREE.Color(0x006b8f),
          emissiveIntensity: 0.6,
        })
      )
      die.position.y = 0.12
      root.add(die)

      // Glowing circuit bezel on top of CPU die
      const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.04, 0.72), cyanGlowMat)
      bezel.position.y = 0.24
      root.add(bezel)

      // Metallic processor pins around all 4 sides
      const pinGeo = new THREE.BoxGeometry(0.06, 0.06, 0.22)
      for (let i = -3; i <= 3; i++) {
        const offset = i * 0.26
        const p1 = new THREE.Mesh(pinGeo, chromeMat)
        p1.position.set(offset, 0, 1.14)
        root.add(p1)
        const p2 = new THREE.Mesh(pinGeo, chromeMat)
        p2.position.set(offset, 0, -1.14)
        root.add(p2)
        const p3 = new THREE.Mesh(pinGeo, chromeMat)
        p3.rotation.y = Math.PI / 2
        p3.position.set(1.14, 0, offset)
        root.add(p3)
        const p4 = new THREE.Mesh(pinGeo, chromeMat)
        p4.rotation.y = Math.PI / 2
        p4.position.set(-1.14, 0, offset)
        root.add(p4)
      }

      // Orbiting holographic gyroscope rings
      const r1 = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.022, 10, 64), cyanGlowMat)
      r1.rotation.x = Math.PI * 0.36
      root.add(r1)
      animatedRings.push(r1)

      const r2 = new THREE.Mesh(new THREE.TorusGeometry(1.92, 0.018, 10, 64), purpleGlowMat)
      r2.rotation.y = Math.PI * 0.28
      root.add(r2)
      animatedRings.push(r2)

      root.rotation.x = 0.48
      root.rotation.z = -0.2
    } else if (variant === 'sphere') {
      // About Section: Futuristic layered identity sphere + wireframe shell
      const inner = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.95, 1),
        new THREE.MeshStandardMaterial({
          color: 0x0b1a30,
          metalness: 0.9,
          roughness: 0.2,
          emissive: new THREE.Color(0x00a8cc),
          emissiveIntensity: 0.4,
        })
      )
      root.add(inner)
      animatedRings.push(inner)

      const cage = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.42, 1),
        new THREE.MeshBasicMaterial({
          color: 0x38e8ff,
          wireframe: true,
          transparent: true,
          opacity: 0.45,
        })
      )
      root.add(cage)
      animatedRings.push(cage)

      const orbit = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.024, 10, 64), purpleGlowMat)
      orbit.rotation.x = Math.PI * 0.42
      root.add(orbit)
      animatedRings.push(orbit)
    } else if (variant === 'skills-orb') {
      // Skills Section: Orbital neural constellation with glowing satellite nodes
      const hub = new THREE.Mesh(new THREE.OctahedronGeometry(0.68, 0), chromeMat)
      root.add(hub)
      animatedRings.push(hub)

      const ringRadii = [1.22, 1.56, 1.88]
      const ringColors = [cyanGlowMat, mintGlowMat, purpleGlowMat]
      ringRadii.forEach((rad, idx) => {
        const g = new THREE.Group()
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(rad, 0.015, 8, 64),
          ringColors[idx]
        )
        g.add(ring)
        // Satellite technology nodes orbiting each track
        for (let k = 0; k < 4; k++) {
          const a = (k / 4) * Math.PI * 2 + idx * 0.6
          const node = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 16), ringColors[idx])
          node.position.set(Math.cos(a) * rad, Math.sin(a) * rad, 0)
          g.add(node)
        }
        g.rotation.x = 0.55 + idx * 0.45
        g.rotation.y = idx * 0.5
        root.add(g)
        animatedRings.push(g)
      })
    } else if (variant === 'prism') {
      // Education Section: Rotating academic crystalline prism & halo
      const prism = new THREE.Mesh(
        new THREE.OctahedronGeometry(1.22, 0),
        new THREE.MeshPhysicalMaterial({
          color: 0x0ea5e9,
          metalness: 0.78,
          roughness: 0.14,
          transmission: 0.25,
          transparent: true,
          opacity: 0.88,
          emissive: new THREE.Color(0x0369a1),
          emissiveIntensity: 0.45,
        })
      )
      root.add(prism)
      animatedRings.push(prism)

      const wire = new THREE.Mesh(
        new THREE.OctahedronGeometry(1.48, 0),
        new THREE.MeshBasicMaterial({
          color: 0x7dd3fc,
          wireframe: true,
          transparent: true,
          opacity: 0.45,
        })
      )
      root.add(wire)
      animatedRings.push(wire)

      const baseRing = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.02, 10, 64), cyanGlowMat)
      baseRing.rotation.x = Math.PI * 0.48
      baseRing.position.y = -0.35
      root.add(baseRing)
      animatedRings.push(baseRing)
    } else {
      // Contact Section: Glowing signal beacon core
      const core = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.82, 0),
        new THREE.MeshStandardMaterial({
          color: 0xe0f8ff,
          metalness: 0.94,
          roughness: 0.15,
          emissive: new THREE.Color(0x00d9ff),
          emissiveIntensity: 0.95,
        })
      )
      root.add(core)
      animatedRings.push(core)

      for (let i = 0; i < 3; i++) {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(1.18 + i * 0.28, 0.018, 10, 64),
          i === 1 ? purpleGlowMat : cyanGlowMat
        )
        ring.rotation.x = Math.PI * (0.28 + i * 0.22)
        root.add(ring)
        animatedRings.push(ring)
      }
    }

    const pointer = { x: 0, y: 0 }
    const onMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth - 0.5) * 2
      pointer.y = (e.clientY / window.innerHeight - 0.5) * 2
    }
    window.addEventListener('pointermove', onMove, { passive: true })

    const onResize = () => {
      if (!container) return
      const cw = container.clientWidth || 320
      const ch = container.clientHeight || 280
      camera.aspect = cw / ch
      camera.updateProjectionMatrix()
      renderer.setSize(cw, ch)
    }
    window.addEventListener('resize', onResize)

    let rafId = 0
    const clock = new THREE.Clock()

    const animate = () => {
      rafId = requestAnimationFrame(animate)
      if (!inView) return
      const t = clock.getElapsedTime()

      if (!prefersReducedMotion) {
        root.position.y = Math.sin(t * 1.4) * 0.12
        animatedRings.forEach((obj, idx) => {
          const dir = idx % 2 === 0 ? 1 : -1
          obj.rotation.y += 0.008 * dir
          obj.rotation.z += 0.004 * (idx % 2 === 0 ? -1 : 1)
        })
        root.rotation.y += (pointer.x * 0.55 - root.rotation.y) * 0.05
        const targetX = variant === 'chip' ? 0.48 + pointer.y * 0.22 : pointer.y * 0.35
        root.rotation.x += (targetX - root.rotation.x) * 0.05
      }

      renderer.render(scene, camera)
    }
    animate()

    return () => {
      cancelAnimationFrame(rafId)
      observer.disconnect()
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('resize', onResize)
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [variant])

  return <div ref={containerRef} className={className} aria-hidden="true" />
}
