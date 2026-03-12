/**
 * TechStack — Floating glass spheres with real tech icons (HTML labels).
 * Spring physics: spheres cluster together, mouse cursor repels them.
 */
import { useRef, useMemo, useEffect, useCallback } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import './TechStack.css'

const CDN = 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons'
const SI  = 'https://cdn.jsdelivr.net/npm/simple-icons/icons'

const SKILLS = [
  { name: 'Python',     icon: `${CDN}/python/python-original.svg`                                   },
  { name: 'JavaScript', icon: `${CDN}/javascript/javascript-original.svg`                           },
  { name: 'TypeScript', icon: `${CDN}/typescript/typescript-original.svg`                           },
  { name: 'React',      icon: `${CDN}/react/react-original.svg`                                     },
  { name: 'Node.js',    icon: `${CDN}/nodejs/nodejs-original.svg`                                   },
  { name: 'SQL',        icon: `${CDN}/mysql/mysql-original.svg`                                     },
  { name: 'MongoDB',    icon: `${CDN}/mongodb/mongodb-original.svg`                                 },
  { name: 'C#',         icon: `${CDN}/csharp/csharp-original.svg`                                  },
  { name: '.NET',       icon: `${CDN}/dotnetcore/dotnetcore-original.svg`                           },
  { name: 'Java',       icon: `${CDN}/java/java-original.svg`                                       },
  { name: 'AWS',        icon: `${CDN}/amazonwebservices/amazonwebservices-plain-wordmark.svg`        },
  { name: 'Azure',      icon: `${CDN}/azure/azure-original.svg`                                     },
  { name: 'GCP',        icon: `${CDN}/googlecloud/googlecloud-original.svg`                         },
  { name: 'Spark',      icon: `${CDN}/apachespark/apachespark-original.svg`                         },
  { name: 'CSS',        icon: `${CDN}/css3/css3-original.svg`                                       },
  { name: 'Git',        icon: `${CDN}/git/git-original.svg`                                         },
  { name: 'Power BI',   icon: `${SI}/powerbi.svg`                                                   },
  { name: 'Excel',      icon: `${SI}/microsoftexcel.svg`                                            },
]

// ─── Glass texture ────────────────────────────────────────────────────────────

function makeGlassTexture(): THREE.CanvasTexture {
  const S = 256
  const c = document.createElement('canvas')
  c.width = S; c.height = S
  const ctx = c.getContext('2d')!

  ctx.beginPath()
  ctx.arc(S / 2, S / 2, S / 2 - 1, 0, Math.PI * 2)
  ctx.clip()

  const g = ctx.createRadialGradient(S * 0.36, S * 0.28, 0, S / 2, S / 2, S / 2)
  g.addColorStop(0.00, 'rgba(255,255,255,0.95)')
  g.addColorStop(0.22, 'rgba(230,215,255,0.88)')
  g.addColorStop(0.60, 'rgba(148,100,215,0.80)')
  g.addColorStop(1.00, 'rgba(45,5,80,0.65)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, S, S)

  const sg = ctx.createRadialGradient(S * 0.33, S * 0.27, 0, S * 0.33, S * 0.27, S * 0.20)
  sg.addColorStop(0, 'rgba(255,255,255,0.82)')
  sg.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = sg
  ctx.fillRect(0, 0, S, S)

  return new THREE.CanvasTexture(c)
}

// ─── Physics ─────────────────────────────────────────────────────────────────

interface Ball {
  x: number; y: number
  hx: number; hy: number
  vx: number; vy: number
  r: number
}

// Spawn all balls tightly clustered in the centre — they'll collide on load.
// Home positions form a dense 3×6 grid with spacing LESS than ball diameter,
// guaranteeing immediate overlap and chaotic separation on first frame.
function makeBalls(): Ball[] {
  return SKILLS.map((_, i) => {
    const col = i % 6
    const row = Math.floor(i / 6)
    return {
      // tight 3×6 cluster — spacing ≈ 2.5 vs diameter ≈ 4.8 → big overlap → instant chaos
      x:  -3.0 + col * 1.2 + (Math.random() - 0.5) * 0.4,
      y:  -1.2 + row * 1.2 + (Math.random() - 0.5) * 0.4,
      hx:  0,   // all home positions at centre — soft pull back to middle of canvas
      hy:  0,
      vx: (Math.random() - 0.5) * 0.22,   // high launch velocity
      vy: (Math.random() - 0.5) * 0.22,
      r:  0.92 + Math.random() * 0.15,     // 40% of previous 2x size (−60%)
    }
  })
}

// ─── Scene ────────────────────────────────────────────────────────────────────

const SPRING   = 0.004   // very soft — balls wander freely
const DAMP     = 0.82    // low damping — energy persists, continuous motion
const RESTITUT = 0.94    // near-elastic bouncing
const NOISE    = 0.010   // Brownian kick every frame so balls never fully stop
const WALL_X   = 7.5     // soft boundary (camera shows ≈ ±9)
const WALL_Y   = 4.5
const WALL_F   = 0.10
const CURSOR_R = 3.5
const CURSOR_F = 0.16

const Scene = () => {
  const meshRefs = useRef<(THREE.Mesh | null)[]>([])
  const balls    = useRef<Ball[]>(makeBalls())
  const mouse    = useRef({ x: 9999, y: 9999 })
  const camRef   = useRef<THREE.PerspectiveCamera | null>(null)

  const glassTex = useMemo(() => makeGlassTexture(), [])

  const onMouseMove = useCallback((e: MouseEvent) => {
    const cam = camRef.current
    if (!cam) return
    const nx =  (e.clientX / window.innerWidth)  * 2 - 1
    const ny = -((e.clientY / window.innerHeight) * 2 - 1)
    const vec = new THREE.Vector3(nx, ny, 0.5).unproject(cam)
    const dir = vec.sub(cam.position).normalize()
    const t   = -cam.position.z / dir.z
    mouse.current.x = cam.position.x + dir.x * t
    mouse.current.y = cam.position.y + dir.y * t
  }, [])

  useEffect(() => {
    window.addEventListener('mousemove', onMouseMove)
    return () => window.removeEventListener('mousemove', onMouseMove)
  }, [onMouseMove])

  useFrame(({ camera }) => {
    camRef.current = camera as THREE.PerspectiveCamera
    const bs = balls.current
    const mx = mouse.current.x
    const my = mouse.current.y

    for (let i = 0; i < bs.length; i++) {
      const b = bs[i]

      // Spring to home
      b.vx += (b.hx - b.x) * SPRING
      b.vy += (b.hy - b.y) * SPRING

      // Cursor repulsion
      const dx = b.x - mx, dy = b.y - my
      const d2 = dx * dx + dy * dy
      if (d2 < CURSOR_R * CURSOR_R && d2 > 0.0001) {
        const d = Math.sqrt(d2)
        const f = (1 - d / CURSOR_R) * CURSOR_F
        b.vx += (dx / d) * f
        b.vy += (dy / d) * f
      }

      // Ball-ball collisions (elastic)
      for (let j = i + 1; j < bs.length; j++) {
        const o  = bs[j]
        const ex = b.x - o.x, ey = b.y - o.y
        const md = b.r + o.r
        const e2 = ex * ex + ey * ey
        if (e2 < md * md && e2 > 0.0001) {
          const ed  = Math.sqrt(e2)
          const pen = (md - ed) * 0.5
          const nx  = ex / ed, ny = ey / ed
          // Separate
          b.x += nx * pen; b.y += ny * pen
          o.x -= nx * pen; o.y -= ny * pen
          // Exchange velocity along normal (with restitution)
          const rv = (b.vx - o.vx) * nx + (b.vy - o.vy) * ny
          if (rv < 0) {
            const imp = rv * RESTITUT
            b.vx -= imp * nx; b.vy -= imp * ny
            o.vx += imp * nx; o.vy += imp * ny
          }
        }
      }

      // Brownian kick — balls never fully settle
      b.vx += (Math.random() - 0.5) * NOISE
      b.vy += (Math.random() - 0.5) * NOISE

      // Soft boundary walls
      if (b.x >  WALL_X) b.vx -= (b.x - WALL_X) * WALL_F
      if (b.x < -WALL_X) b.vx += (-WALL_X - b.x) * WALL_F
      if (b.y >  WALL_Y) b.vy -= (b.y - WALL_Y) * WALL_F
      if (b.y < -WALL_Y) b.vy += (-WALL_Y - b.y) * WALL_F

      b.vx *= DAMP; b.vy *= DAMP
      b.x  += b.vx; b.y  += b.vy

      const mesh = meshRefs.current[i]
      if (mesh) { mesh.position.x = b.x; mesh.position.y = b.y }
    }
  })

  return (
    <>
      <ambientLight intensity={1.6} />
      <directionalLight position={[5, 10, 8]} intensity={1.2} />
      <pointLight position={[-4, 4, 6]} intensity={1.0} color="#c2a4ff" />

      {SKILLS.map(({ name, icon }, i) => (
        <mesh
          key={name}
          ref={(el) => { meshRefs.current[i] = el }}
          position={[balls.current[i].x, balls.current[i].y, 0]}
        >
          <sphereGeometry args={[balls.current[i].r, 48, 48]} />
          <meshStandardMaterial
            map={glassTex}
            roughness={0.04}
            metalness={0.08}
            transparent
            opacity={0.97}
          />

          <Html center zIndexRange={[0, 0]}>
            <div className="sphere-label">
              <img
                src={icon}
                alt={name}
                className="sphere-icon"
                draggable={false}
              />
              <span className="sphere-name">{name}</span>
            </div>
          </Html>
        </mesh>
      ))}
    </>
  )
}

// ─── Export ───────────────────────────────────────────────────────────────────

const TechStack = () => (
  <div className="techstack-section">
    <h2 className="techstack-heading">MY TECH STACK</h2>
    <div className="techstack-canvas-wrap">
      <Canvas
        camera={{ position: [0, 0, 18], fov: 40 }}
        dpr={[1, Math.min(window.devicePixelRatio, 2)]}
        gl={{ antialias: true, alpha: true }}
        style={{ background: 'transparent' }}
      >
        <Scene />
      </Canvas>
    </div>
  </div>
)

export default TechStack
