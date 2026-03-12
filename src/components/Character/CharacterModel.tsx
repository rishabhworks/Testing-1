/**
 * CharacterModel — Particle monogram "RM"
 *
 * Particles are sampled from the letter shapes of "RM" rendered onto a canvas.
 * Each particle has a "home" position (the letter outline) and a velocity.
 * Mouse proximity scatters particles; they spring back when the cursor leaves.
 */
import { useRef, useMemo, useEffect, Suspense } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import './CharacterModel.css'

// ─── Sample letter positions from canvas text ────────────────────────────────

function sampleLetterPositions(count: number): Float32Array {
  const W = 600
  const H = 300
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!

  ctx.fillStyle = '#ffffff'
  ctx.font = `bold 220px "Arial Black", Arial, sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('RM', W / 2, H / 2)

  const { data } = ctx.getImageData(0, 0, W, H)

  // Collect all lit pixels
  const lit: [number, number][] = []
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4
      if (data[i + 3] > 128) lit.push([x, y])
    }
  }

  // Uniform subsample
  const step = Math.max(1, Math.floor(lit.length / count))
  const sampled = lit.filter((_, i) => i % step === 0).slice(0, count)

  const pos = new Float32Array(sampled.length * 3)
  sampled.forEach(([x, y], i) => {
    pos[i * 3]     =  (x / W - 0.5) * 5.5   // x: -2.75 … 2.75
    pos[i * 3 + 1] = -(y / H - 0.5) * 2.8   // y: flipped
    pos[i * 3 + 2] =  (Math.random() - 0.5) * 0.2
  })
  return pos
}

// ─── Particle mesh ───────────────────────────────────────────────────────────

const PARTICLE_COUNT = 4500

const Particles = () => {
  const { viewport } = useThree()
  const pointsRef = useRef<THREE.Points>(null)

  // Home positions (letter shape)
  const home = useMemo(() => sampleLetterPositions(PARTICLE_COUNT), [])

  // Current positions (start scattered, converge to home on mount)
  const positions = useMemo(() => {
    const arr = new Float32Array(home.length)
    for (let i = 0; i < arr.length; i += 3) {
      arr[i]     = home[i]     + (Math.random() - 0.5) * 6
      arr[i + 1] = home[i + 1] + (Math.random() - 0.5) * 4
      arr[i + 2] = home[i + 2]
    }
    return arr
  }, [home])

  // Velocity buffer
  const vel = useMemo(() => new Float32Array(home.length), [home])

  // Per-particle random phase for gentle drift
  const phase = useMemo(() => {
    const arr = new Float32Array(home.length / 3)
    for (let i = 0; i < arr.length; i++) arr[i] = Math.random() * Math.PI * 2
    return arr
  }, [home])

  // Mouse in world space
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

  // Colors: accent purple gradient based on Y position
  const colors = useMemo(() => {
    const n = home.length / 3
    const arr = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) {
      const t = (home[i * 3 + 1] + 1.4) / 2.8  // 0…1
      // gradient: deep purple → lavender
      arr[i * 3]     = 0.55 + t * 0.25   // R
      arr[i * 3 + 1] = 0.30 + t * 0.35   // G
      arr[i * 3 + 2] = 0.85 + t * 0.15   // B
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
        // Scatter away from cursor
        const d     = Math.sqrt(d2)
        const force = (1 - d / REPEL_R) * 0.22
        ax += (dx / (d + 0.001)) * force
        ay += (dy / (d + 0.001)) * force
        pos[i3 + 2] += (0.4 - pos[i3 + 2]) * 0.1
      } else {
        pos[i3 + 2] += (0 - pos[i3 + 2]) * 0.06
      }

      // Gentle drift at home
      const drift = Math.sin(t * 0.9 + phase[i]) * 0.0006

      // Spring back to home
      ax += (hx - px) * 0.09
      ay += (hy + drift - py) * 0.09

      // Integrate velocity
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
        size={0.028}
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
