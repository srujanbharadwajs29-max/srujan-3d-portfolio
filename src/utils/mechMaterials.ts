import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

/** Generates a shared high-realism studio IBL environment map for true chrome/titanium reflections. */
export function applyStudioEnvironment(renderer: THREE.WebGLRenderer, scene: THREE.Scene) {
  const pmrem = new THREE.PMREMGenerator(renderer)
  pmrem.compileEquirectangularShader()
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environment = envTex
  pmrem.dispose()
  return envTex
}

/** Procedural brushed titanium armor plate texture with panel seams, micro-rivets, and wear. */
export function createArmorPlateTextures() {
  const size = 512
  const albedo = document.createElement('canvas')
  albedo.width = size
  albedo.height = size
  const ctx = albedo.getContext('2d')!

  const grad = ctx.createLinearGradient(0, 0, size, size)
  grad.addColorStop(0, '#cfd8e4')
  grad.addColorStop(0.45, '#b1bccb')
  grad.addColorStop(1, '#8c99ab')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, size, size)

  // Fine horizontal brushed metal grain
  for (let i = 0; i < 650; i++) {
    const y = Math.random() * size
    const alpha = 0.025 + Math.random() * 0.045
    ctx.strokeStyle = Math.random() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(20,30,45,${alpha})`
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(size, y)
    ctx.stroke()
  }

  // Hard-surface geometric panel seam lines
  ctx.strokeStyle = 'rgba(20, 32, 48, 0.45)'
  ctx.lineWidth = 2.5
  ctx.strokeRect(24, 24, size - 48, size - 48)
  ctx.beginPath()
  ctx.moveTo(24, size * 0.5)
  ctx.lineTo(size * 0.36, size * 0.5)
  ctx.lineTo(size * 0.44, size * 0.36)
  ctx.lineTo(size - 24, size * 0.36)
  ctx.stroke()

  // Subtle cyan technical accent stripe
  ctx.strokeStyle = 'rgba(0, 229, 255, 0.38)'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(32, size * 0.84)
  ctx.lineTo(size * 0.42, size * 0.84)
  ctx.stroke()

  // Micro-rivets along panel borders
  ctx.fillStyle = 'rgba(30, 41, 59, 0.55)'
  const rivets = [40, 120, 256, 392, 472]
  rivets.forEach((rx) => {
    ctx.beginPath()
    ctx.arc(rx, 40, 3.2, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(rx, size - 40, 3.2, 0, Math.PI * 2)
    ctx.fill()
  })

  // Matching bump map for tactile machined seams & grain
  const bump = document.createElement('canvas')
  bump.width = size
  bump.height = size
  const bCtx = bump.getContext('2d')!
  bCtx.fillStyle = '#808080'
  bCtx.fillRect(0, 0, size, size)
  for (let i = 0; i < 650; i++) {
    const y = Math.random() * size
    const v = 112 + Math.floor(Math.random() * 34)
    bCtx.strokeStyle = `rgb(${v},${v},${v})`
    bCtx.beginPath()
    bCtx.moveTo(0, y)
    bCtx.lineTo(size, y)
    bCtx.stroke()
  }
  bCtx.strokeStyle = '#303030'
  bCtx.lineWidth = 4
  bCtx.strokeRect(24, 24, size - 48, size - 48)
  bCtx.beginPath()
  bCtx.moveTo(24, size * 0.5)
  bCtx.lineTo(size * 0.36, size * 0.5)
  bCtx.lineTo(size * 0.44, size * 0.36)
  bCtx.lineTo(size - 24, size * 0.36)
  bCtx.stroke()

  const albedoMap = new THREE.CanvasTexture(albedo)
  albedoMap.colorSpace = THREE.SRGBColorSpace
  const bumpMap = new THREE.CanvasTexture(bump)
  return { albedoMap, bumpMap }
}

/** Procedural diagonal carbon-fiber weave texture for inner endoskeletons. */
export function createCarbonFiberTexture() {
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!

  ctx.fillStyle = '#141b26'
  ctx.fillRect(0, 0, size, size)

  const cell = 16
  for (let y = 0; y < size; y += cell) {
    for (let x = 0; x < size; x += cell) {
      const even = ((x + y) / cell) % 2 === 0
      const g = ctx.createLinearGradient(x, y, x + cell, y + cell)
      if (even) {
        g.addColorStop(0, '#2a3444')
        g.addColorStop(0.5, '#121822')
        g.addColorStop(1, '#263040')
      } else {
        g.addColorStop(0, '#101620')
        g.addColorStop(0.5, '#333f52')
        g.addColorStop(1, '#101620')
      }
      ctx.fillStyle = g
      ctx.fillRect(x, y, cell - 1, cell - 1)
    }
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(3, 3)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/** Creates an extruded chamfered polygonal armor plate. */
export function createBeveledPlate(points: [number, number][], depth: number, bevel = 0.025) {
  const shape = new THREE.Shape()
  points.forEach(([x, y], i) => {
    if (i === 0) shape.moveTo(x, y)
    else shape.lineTo(x, y)
  })
  shape.closePath()
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
  })
  geo.center()
  return geo
}
