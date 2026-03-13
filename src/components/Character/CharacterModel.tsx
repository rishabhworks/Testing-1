/**
 * CharacterModel — Particle face portrait
 *
 * Particles are sampled from a canvas-drawn face.
 * Each particle has a "home" position and a velocity.
 * Mouse proximity scatters particles; they spring back when the cursor leaves.
 */
import { useRef, useMemo, useEffect, Suspense } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import './CharacterModel.css'

// ─── Draw & sample face silhouette from canvas ───────────────────────────────

function sampleFacePositions(count: number): Float32Array {
  const W = 360
  const H = 440
  const canvas = document.createElement('canvas')
  canvas.width  = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  const cx  = W / 2

  const faceCY = 210
  const faceRX = 100
  const faceRY = 120

  ctx.fillStyle   = '#ffffff'
  ctx.strokeStyle = '#ffffff'
  ctx.lineCap     = 'round'

  // ── Sideways cap ──────────────────────────────────────────────────────────
  const capBaseY = faceCY - faceRY * 0.84   // sits just above hairline

  // Dome — rounded top, slightly left-of-center so brim has room on the right
  ctx.beginPath()
  ctx.moveTo(cx - faceRX * 0.94, capBaseY + 6)
  ctx.bezierCurveTo(cx - faceRX * 1.02, capBaseY - faceRY * 0.42, cx - faceRX * 0.55, capBaseY - faceRY * 0.78, cx - faceRX * 0.05, capBaseY - faceRY * 0.82)
  ctx.bezierCurveTo(cx + faceRX * 0.48,  capBaseY - faceRY * 0.78, cx + faceRX * 0.88, capBaseY - faceRY * 0.42, cx + faceRX * 0.92, capBaseY + 6)
  ctx.closePath()
  ctx.fill()

  // Brim — flat visor extending to the right
  const brimY  = capBaseY + 2
  const brimX0 = cx + faceRX * 0.52   // where brim starts (right side of dome)
  const brimX1 = cx + faceRX * 1.88   // tip of brim
  ctx.beginPath()
  ctx.moveTo(brimX0, brimY - 5)
  ctx.lineTo(brimX1, brimY - 9)
  ctx.lineTo(brimX1, brimY + 4)
  ctx.lineTo(brimX0, brimY + 9)
  ctx.closePath()
  ctx.fill()

  // Cap band — horizontal line at base of dome
  ctx.lineWidth = 5
  ctx.beginPath()
  ctx.moveTo(cx - faceRX * 0.94, capBaseY + 5)
  ctx.lineTo(cx + faceRX * 0.92, capBaseY + 5)
  ctx.stroke()

  // Button on top
  ctx.fillStyle = '#ffffff'
  ctx.beginPath()
  ctx.arc(cx - faceRX * 0.05, capBaseY - faceRY * 0.8, 5, 0, Math.PI * 2)
  ctx.fill()

  // ── Face ──────────────────────────────────────────────────────────────────
  ctx.beginPath()
  ctx.ellipse(cx, faceCY, faceRX, faceRY, 0, 0, Math.PI * 2)
  ctx.fill()

  // ── Ears ──────────────────────────────────────────────────────────────────
  ctx.beginPath()
  ctx.ellipse(cx - faceRX + 4, faceCY, 14, 22, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(cx + faceRX - 4, faceCY, 14, 22, 0, 0, Math.PI * 2)
  ctx.fill()

  // ── Glasses (round frames) ─────────────────────────────────────────────────
  const glassY = faceCY - faceRY * 0.1
  const lensR  = 34
  const gap    = 12
  const llx    = cx - gap / 2 - lensR
  const rlx    = cx + gap / 2 + lensR
  const ft     = 6

  // Cut lens interiors
  ctx.globalCompositeOperation = 'destination-out'
  ctx.fillStyle = 'rgba(0,0,0,1)'
  ctx.beginPath(); ctx.arc(llx, glassY, lensR - ft, 0, Math.PI * 2); ctx.fill()
  ctx.beginPath(); ctx.arc(rlx, glassY, lensR - ft, 0, Math.PI * 2); ctx.fill()
  ctx.globalCompositeOperation = 'source-over'

  // Pupils — small dots visible through the hollow lenses
  ctx.fillStyle = '#ffffff'
  ctx.beginPath(); ctx.arc(llx + 3, glassY + 5, 7, 0, Math.PI * 2); ctx.fill()
  ctx.beginPath(); ctx.arc(rlx + 3, glassY + 5, 7, 0, Math.PI * 2); ctx.fill()

  // Frames
  ctx.strokeStyle = '#ffffff'
  ctx.lineWidth   = ft * 1.8
  ctx.beginPath(); ctx.arc(llx, glassY, lensR, 0, Math.PI * 2); ctx.stroke()
  ctx.beginPath(); ctx.arc(rlx, glassY, lensR, 0, Math.PI * 2); ctx.stroke()

  // Bridge
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.moveTo(llx + lensR, glassY)
  ctx.lineTo(rlx - lensR, glassY)
  ctx.stroke()

  // Temples
  ctx.beginPath(); ctx.moveTo(llx - lensR, glassY); ctx.lineTo(cx - faceRX + 6, glassY - 8); ctx.stroke()
  ctx.beginPath(); ctx.moveTo(rlx + lensR, glassY); ctx.lineTo(cx + faceRX - 6, glassY - 8); ctx.stroke()

  // ── Eyebrows ──────────────────────────────────────────────────────────────
  ctx.lineWidth = 9
  const browY   = glassY - lensR - 12
  ctx.beginPath()
  ctx.moveTo(llx - lensR * 0.7, browY + 5)
  ctx.quadraticCurveTo(llx, browY - 6, llx + lensR * 0.7, browY + 3)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(rlx - lensR * 0.7, browY + 3)
  ctx.quadraticCurveTo(rlx, browY - 6, rlx + lensR * 0.7, browY + 5)
  ctx.stroke()

  // ── Nose ──────────────────────────────────────────────────────────────────
  ctx.fillStyle = '#ffffff'
  const noseTipY = glassY + lensR + 14
  ctx.lineWidth  = 3.5
  ctx.beginPath(); ctx.moveTo(cx - 4, glassY + lensR * 0.5); ctx.quadraticCurveTo(cx - 9, noseTipY - 4, cx - 12, noseTipY + 2); ctx.stroke()
  ctx.beginPath(); ctx.moveTo(cx + 4, glassY + lensR * 0.5); ctx.quadraticCurveTo(cx + 9, noseTipY - 4, cx + 12, noseTipY + 2); ctx.stroke()
  ctx.beginPath(); ctx.ellipse(cx, noseTipY + 2, 7, 5, 0, 0, Math.PI * 2); ctx.fill()

  // ── Smirk — carved out as negative space (same trick as glasses) ──────────
  const smileY = faceCY + faceRY * 0.38
  ctx.globalCompositeOperation = 'destination-out'
  ctx.strokeStyle = 'rgba(0,0,0,1)'
  ctx.lineWidth   = 9
  ctx.beginPath()
  ctx.moveTo(cx - 26, smileY - 2)
  ctx.bezierCurveTo(cx - 8, smileY + 12, cx + 8, smileY + 12, cx + 26, smileY - 2)
  ctx.stroke()
  ctx.globalCompositeOperation = 'source-over'
  ctx.strokeStyle = '#ffffff'

  // ── Neck ──────────────────────────────────────────────────────────────────
  ctx.fillStyle = '#ffffff'
  const neckTop = faceCY + faceRY * 0.82
  ctx.fillRect(cx - 28, neckTop, 56, 38)

  // ── Shoulders ─────────────────────────────────────────────────────────────
  ctx.beginPath()
  ctx.moveTo(cx - 28,      neckTop + 34)
  ctx.lineTo(cx - W * 0.42, H - 10)
  ctx.lineTo(cx + W * 0.42, H - 10)
  ctx.lineTo(cx + 28,      neckTop + 34)
  ctx.closePath()
  ctx.fill()

  // ── Sample lit pixels ─────────────────────────────────────────────────────
  const { data } = ctx.getImageData(0, 0, W, H)
  const lit: [number, number][] = []
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++)
      if (data[(y * W + x) * 4 + 3] > 128) lit.push([x, y])

  const step    = Math.max(1, Math.floor(lit.length / count))
  const sampled = lit.filter((_, i) => i % step === 0).slice(0, count)
  const pos     = new Float32Array(sampled.length * 3)
  sampled.forEach(([x, y], i) => {
    pos[i * 3]     =  (x / W - 0.5) * 3.2
    pos[i * 3 + 1] = -(y / H - 0.5) * 3.9
    pos[i * 3 + 2] =  (Math.random() - 0.5) * 0.2
  })
  return pos
}

// ─── Particle mesh ───────────────────────────────────────────────────────────

const PARTICLE_COUNT = 9000

const Particles = () => {
  const { viewport } = useThree()
  const pointsRef = useRef<THREE.Points>(null)

  const home = useMemo(() => sampleFacePositions(PARTICLE_COUNT), [])

  const positions = useMemo(() => {
    const arr = new Float32Array(home.length)
    for (let i = 0; i < arr.length; i += 3) {
      arr[i]     = home[i]     + (Math.random() - 0.5) * 6
      arr[i + 1] = home[i + 1] + (Math.random() - 0.5) * 4
      arr[i + 2] = home[i + 2]
    }
    return arr
  }, [home])

  const vel = useMemo(() => new Float32Array(home.length), [home])

  const phase = useMemo(() => {
    const arr = new Float32Array(home.length / 3)
    for (let i = 0; i < arr.length; i++) arr[i] = Math.random() * Math.PI * 2
    return arr
  }, [home])

  const mouse = useRef(new THREE.Vector2(9999, 9999))
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      mouse.current.set(
        (e.clientX / window.innerWidth) * 2 - 1,
        -((e.clientY / window.innerHeight) * 2 - 1),
      )
    }
    window.addEventListener('mousemove', handler)
    return () => window.removeEventListener('mousemove', handler)
  }, [])

  const colors = useMemo(() => {
    const n   = home.length / 3
    const arr = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) {
      const t = Math.max(0, Math.min(1, (home[i * 3 + 1] + 1.95) / 3.9)) // 0=bottom 1=top
      // 3-stop: deep indigo → cool white → warm amber
      let r, g, b
      if (t < 0.5) {
        const s = t * 2
        r = 0.32 + s * 0.54   // indigo → white
        g = 0.18 + s * 0.72
        b = 0.78 + s * 0.22
      } else {
        const s = (t - 0.5) * 2
        r = 0.86 + s * 0.14   // white → amber
        g = 0.90 - s * 0.22
        b = 1.00 - s * 0.78
      }
      arr[i * 3] = r; arr[i * 3 + 1] = g; arr[i * 3 + 2] = b
    }
    return arr
  }, [home])

  useFrame(({ clock }) => {
    if (!pointsRef.current) return
    const pos = pointsRef.current.geometry.attributes.position.array as Float32Array
    const t   = clock.elapsedTime

    const mwx = mouse.current.x * viewport.width  * 0.5
    const mwy = mouse.current.y * viewport.height * 0.5
    const REPEL_R  = 1.1
    const REPEL_R2 = REPEL_R * REPEL_R
    const n = pos.length / 3

    for (let i = 0; i < n; i++) {
      const i3 = i * 3
      const hx = home[i3], hy = home[i3 + 1]
      const px = pos[i3],  py = pos[i3 + 1]

      const dx = px - mwx
      const dy = py - mwy
      const d2 = dx * dx + dy * dy

      let ax = 0, ay = 0

      if (d2 < REPEL_R2) {
        const d     = Math.sqrt(d2)
        const force = (1 - d / REPEL_R) * 0.22
        ax += (dx / (d + 0.001)) * force
        ay += (dy / (d + 0.001)) * force
        pos[i3 + 2] += (0.4 - pos[i3 + 2]) * 0.1
      } else {
        pos[i3 + 2] += (0 - pos[i3 + 2]) * 0.06
      }

      const drift = Math.sin(t * 0.9 + phase[i]) * 0.0006
      ax += (hx - px) * 0.09
      ay += (hy + drift - py) * 0.09

      vel[i3]     = vel[i3]     * 0.82 + ax
      vel[i3 + 1] = vel[i3 + 1] * 0.82 + ay
      vel[i3 + 2] = vel[i3 + 2] * 0.80

      pos[i3]     += vel[i3]
      pos[i3 + 1] += vel[i3 + 1]
      pos[i3 + 2] += vel[i3 + 2]
    }

    pointsRef.current.geometry.attributes.position.needsUpdate = true
  })

  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    g.setAttribute('color',    new THREE.BufferAttribute(colors, 3))
    return g
  }, [positions, colors])

  return (
    <points ref={pointsRef} geometry={geo}>
      <pointsMaterial
        size={0.022}
        vertexColors
        sizeAttenuation
        transparent
        opacity={0.92}
        depthWrite={false}
      />
    </points>
  )
}

// ─── Ambient glow orb ────────────────────────────────────────────────────────

const GlowOrb = () => {
  const meshRef = useRef<THREE.Mesh>(null)
  useFrame(({ clock }) => {
    if (!meshRef.current) return
    meshRef.current.scale.setScalar(1 + Math.sin(clock.elapsedTime * 0.5) * 0.08)
  })
  return (
    <mesh ref={meshRef} position={[0, 0, -1]}>
      <sphereGeometry args={[3, 32, 32]} />
      <meshBasicMaterial color="#3b0764" transparent opacity={0.12} depthWrite={false} />
    </mesh>
  )
}

// ─── Scene ───────────────────────────────────────────────────────────────────

const Scene = () => (
  <>
    <ambientLight intensity={1} />
    <GlowOrb />
    <Suspense fallback={null}>
      <Particles />
    </Suspense>
  </>
)

// ─── Export ──────────────────────────────────────────────────────────────────

const CharacterModel = () => (
  <div className="character-wrap">
    <Canvas
      camera={{ position: [0, 0, 6], fov: 50 }}
      dpr={[1, Math.min(window.devicePixelRatio, 2)]}
      gl={{ antialias: true, alpha: true }}
      style={{ background: 'transparent' }}
    >
      <Scene />
    </Canvas>
  </div>
)

export default CharacterModel
