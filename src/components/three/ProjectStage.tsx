import { useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, Sparkles } from '@react-three/drei'
import * as THREE from 'three'
import type { ProjectItem } from '../../data/profile'
import { useInViewport, usePrefersReducedMotion } from './useInViewport'

type Shape = ProjectItem['shape']

export const STAGE_COLORS: Record<Shape, [string, string]> = {
  network: ['#22d3ee', '#3b82f6'],
  hub: ['#34d399', '#14b8a6'],
  bars: ['#e879f9', '#8b5cf6'],
  docs: ['#fbbf24', '#f97316'],
  pipeline: ['#38bdf8', '#6366f1'],
  waves: ['#f472b6', '#a855f7'],
}

const glow = (c: string, i = 1.6) => <meshStandardMaterial color={c} emissive={c} emissiveIntensity={i} toneMapped={false} />

/* ---------- Pyngyn: task / workflow network graph ---------- */
function NetworkGraph({ a, b }: { a: string; b: string }) {
  const { nodes, lines } = useMemo(() => {
    const n = 26
    const nodes = Array.from({ length: n }, (_, i) => {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / n)
      const theta = Math.PI * (1 + Math.sqrt(5)) * i
      const r = 1.6 + ((i * 37) % 7) * 0.06
      return new THREE.Vector3(Math.cos(theta) * Math.sin(phi) * r, Math.cos(phi) * r, Math.sin(theta) * Math.sin(phi) * r)
    })
    const pts: THREE.Vector3[] = []
    nodes.forEach((p, i) => {
      nodes
        .map((q, j) => ({ j, d: p.distanceTo(q) }))
        .filter((o) => o.j > i)
        .sort((x, y) => x.d - y.d)
        .slice(0, 3)
        .forEach((o) => pts.push(p, nodes[o.j]))
    })
    const geo = new THREE.BufferGeometry().setFromPoints(pts)
    const lines = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: a, transparent: true, opacity: 0.35 }))
    return { nodes, lines }
  }, [a])
  const pulse = useRef<THREE.Mesh>(null)
  useFrame((s) => {
    if (!pulse.current) return
    const t = (s.clock.elapsedTime * 0.6) % nodes.length
    const i = Math.floor(t)
    pulse.current.position.lerpVectors(nodes[i], nodes[(i + 5) % nodes.length], t - i)
  })
  return (
    <group>
      <primitive object={lines} />
      {nodes.map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[i % 5 === 0 ? 0.13 : 0.07, 16, 16]} />
          {glow(i % 5 === 0 ? b : a, i % 5 === 0 ? 2 : 1.2)}
        </mesh>
      ))}
      <mesh ref={pulse}>
        <sphereGeometry args={[0.1, 16, 16]} />
        {glow('#ffffff', 3)}
      </mesh>
      <mesh>
        <icosahedronGeometry args={[0.55, 2]} />
        <meshStandardMaterial color={b} emissive={b} emissiveIntensity={0.6} wireframe />
      </mesh>
    </group>
  )
}

/* ---------- ClientSpace: hub & spoke client network ---------- */
function HubGraph({ a, b }: { a: string; b: string }) {
  const ring = useRef<THREE.Group>(null)
  const clients = useMemo(() => Array.from({ length: 9 }, (_, i) => (i / 9) * Math.PI * 2), [])
  const spokes = useMemo(() => {
    const pts: THREE.Vector3[] = []
    clients.forEach((ang, i) => pts.push(new THREE.Vector3(), new THREE.Vector3(Math.cos(ang) * 1.9, ((i % 3) - 1) * 0.45, Math.sin(ang) * 1.9)))
    return new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: a, transparent: true, opacity: 0.4 }))
  }, [clients, a])
  useFrame((_, d) => {
    if (ring.current) ring.current.rotation.y += d * 0.3
  })
  return (
    <group ref={ring}>
      <mesh>
        <octahedronGeometry args={[0.55, 0]} />
        {glow(b, 1.4)}
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.85, 0.02, 8, 64]} />
        {glow(a, 1)}
      </mesh>
      <primitive object={spokes} />
      {clients.map((ang, i) => (
        <group key={i} position={[Math.cos(ang) * 1.9, ((i % 3) - 1) * 0.45, Math.sin(ang) * 1.9]}>
          <mesh>
            <boxGeometry args={[0.32, 0.22, 0.04]} />
            {glow(a, 0.9)}
          </mesh>
          <mesh position={[0, 0.2, 0]}>
            <sphereGeometry args={[0.06, 12, 12]} />
            {glow('#ffffff', 2)}
          </mesh>
        </group>
      ))}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.9, 0.008, 6, 128]} />
        <meshBasicMaterial color={a} transparent opacity={0.3} />
      </mesh>
    </group>
  )
}

/* ---------- CompensaIQ: live 3D analytics bar chart ---------- */
function BarChart({ a, b }: { a: string; b: string }) {
  const bars = useRef<THREE.Mesh[]>([])
  const grid = 5
  const colorA = useMemo(() => new THREE.Color(a), [a])
  const colorB = useMemo(() => new THREE.Color(b), [b])
  useFrame((s) => {
    const t = s.clock.elapsedTime
    bars.current.forEach((m, i) => {
      if (!m) return
      const x = i % grid, z = Math.floor(i / grid)
      const h = 0.25 + (Math.sin(t * 1.2 + x * 0.8 + z * 0.6) * 0.5 + 0.5) * 1.6
      m.scale.y = h
      m.position.y = h / 2 - 1
      ;(m.material as THREE.MeshStandardMaterial).emissive.copy(colorB).lerp(colorA, h / 1.85)
    })
  })
  return (
    <group rotation={[0.35, Math.PI / 4, 0]}>
      {Array.from({ length: grid * grid }, (_, i) => (
        <mesh
          key={i}
          ref={(m) => {
            if (m) bars.current[i] = m
          }}
          position={[(i % grid) * 0.5 - 1, 0, Math.floor(i / grid) * 0.5 - 1]}
        >
          <boxGeometry args={[0.34, 1, 0.34]} />
          <meshStandardMaterial color={a} emissive={a} emissiveIntensity={0.8} toneMapped={false} />
        </mesh>
      ))}
      <gridHelper args={[3, 6, b, '#334155']} position={[0, -1, 0]} />
    </group>
  )
}

/* ---------- DocSync: document stack with RAG scan beam ---------- */
function DocStack({ a, b }: { a: string; b: string }) {
  const beam = useRef<THREE.Mesh>(null)
  const pages = useRef<THREE.Group>(null)
  useFrame((s) => {
    const t = s.clock.elapsedTime
    if (beam.current) beam.current.position.y = Math.sin(t * 1.4) * 1.1
    if (pages.current) pages.current.children.forEach((c, i) => (c.position.x = Math.sin(t * 0.8 + i * 0.5) * 0.08 * i))
  })
  return (
    <group rotation={[-0.35, 0.5, 0]}>
      <group ref={pages}>
        {Array.from({ length: 6 }, (_, i) => (
          <group key={i} position={[0, 0, (i - 2.5) * 0.28]}>
            <mesh>
              <planeGeometry args={[1.5, 2]} />
              <meshStandardMaterial color="#0f172a" emissive={a} emissiveIntensity={0.08 + i * 0.03} transparent opacity={0.85} side={THREE.DoubleSide} />
            </mesh>
            {Array.from({ length: 6 }, (_, l) => (
              <mesh key={l} position={[-0.15 + (l % 2) * 0.1, 0.7 - l * 0.26, 0.01]}>
                <planeGeometry args={[l === 0 ? 0.7 : 1.05, 0.06]} />
                <meshBasicMaterial color={l === 0 ? b : a} transparent opacity={0.6} />
              </mesh>
            ))}
          </group>
        ))}
      </group>
      <mesh ref={beam} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.2, 2.2]} />
        <meshBasicMaterial color={b} transparent opacity={0.18} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
    </group>
  )
}

/* ---------- Webhook engine: job pipeline through queue stations ---------- */
function Pipeline({ a, b }: { a: string; b: string }) {
  const jobs = useRef<THREE.Mesh[]>([])
  const curve = useMemo(
    () => new THREE.CatmullRomCurve3([new THREE.Vector3(-2.2, -0.6, 0), new THREE.Vector3(-1, 0.6, 0.6), new THREE.Vector3(0, -0.2, -0.4), new THREE.Vector3(1, 0.7, 0.4), new THREE.Vector3(2.2, -0.4, 0)]),
    [],
  )
  const tube = useMemo(() => new THREE.TubeGeometry(curve, 120, 0.025, 8, false), [curve])
  const stations = [0.12, 0.5, 0.88]
  useFrame((s) => {
    const t = s.clock.elapsedTime
    jobs.current.forEach((m, i) => {
      if (!m) return
      const u = (t * 0.12 + i / 10) % 1
      m.position.copy(curve.getPointAt(u))
      m.rotation.set(t + i, t * 1.3, 0)
      const near = stations.some((st) => Math.abs(st - u) < 0.04)
      m.scale.setScalar(near ? 1.5 : 1)
    })
  })
  return (
    <group>
      <mesh geometry={tube}>
        <meshBasicMaterial color={a} transparent opacity={0.5} />
      </mesh>
      {stations.map((st, i) => {
        const p = curve.getPointAt(st)
        return (
          <mesh key={i} position={p}>
            <torusGeometry args={[0.32, 0.03, 8, 48]} />
            {glow(b, 1.6)}
          </mesh>
        )
      })}
      {Array.from({ length: 10 }, (_, i) => (
        <mesh
          key={i}
          ref={(m) => {
            if (m) jobs.current[i] = m
          }}
        >
          <boxGeometry args={[0.16, 0.16, 0.16]} />
          {glow(i === 3 ? '#f43f5e' : a, 1.4)}
        </mesh>
      ))}
    </group>
  )
}

/* ---------- SIGNey: speech / sign waveform rings ---------- */
function Waves({ a, b }: { a: string; b: string }) {
  const rings = useRef<THREE.Mesh[]>([])
  const bars = useRef<THREE.Mesh[]>([])
  useFrame((s) => {
    const t = s.clock.elapsedTime
    rings.current.forEach((m, i) => {
      if (!m) return
      const k = ((t * 0.5 + i / 4) % 1)
      m.scale.setScalar(0.4 + k * 2)
      ;(m.material as THREE.MeshBasicMaterial).opacity = (1 - k) * 0.7
    })
    bars.current.forEach((m, i) => {
      if (!m) return
      const h = 0.2 + Math.abs(Math.sin(t * 3 + i * 0.55)) * (1 - Math.abs(i - 11) / 13) * 1.6
      m.scale.y = h
    })
  })
  return (
    <group>
      {Array.from({ length: 4 }, (_, i) => (
        <mesh
          key={i}
          ref={(m) => {
            if (m) rings.current[i] = m
          }}
          rotation={[Math.PI / 2.4, 0, 0]}
        >
          <torusGeometry args={[1, 0.015, 8, 96]} />
          <meshBasicMaterial color={i % 2 ? a : b} transparent opacity={0.6} />
        </mesh>
      ))}
      {Array.from({ length: 23 }, (_, i) => (
        <mesh
          key={i}
          ref={(m) => {
            if (m) bars.current[i] = m
          }}
          position={[(i - 11) * 0.15, 0, 0]}
        >
          <boxGeometry args={[0.07, 1, 0.07]} />
          {glow(i % 3 ? a : b, 1.5)}
        </mesh>
      ))}
    </group>
  )
}

const VISUALS: Record<Shape, (p: { a: string; b: string }) => React.ReactElement> = {
  network: NetworkGraph,
  hub: HubGraph,
  bars: BarChart,
  docs: DocStack,
  pipeline: Pipeline,
  waves: Waves,
}

function Visual({ shape, active }: { shape: Shape; active: boolean }) {
  const group = useRef<THREE.Group>(null)
  const scale = useRef(0.001)
  useFrame((state, delta) => {
    if (!group.current) return
    if (!active) {
      scale.current = 0.001
      return
    }
    scale.current = THREE.MathUtils.damp(scale.current, 1, 5, delta)
    group.current.scale.setScalar(scale.current)
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, state.pointer.x * 0.5, 3, delta)
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, -state.pointer.y * 0.3, 3, delta)
  })
  const [a, b] = STAGE_COLORS[shape]
  const V = VISUALS[shape]
  return (
    <group ref={group} visible={active}>
      <V a={a} b={b} />
    </group>
  )
}

function Pedestal({ color }: { color: string }) {
  const ring = useRef<THREE.Mesh>(null)
  useFrame((_, delta) => {
    if (ring.current) ring.current.rotation.z += delta * 0.4
  })
  return (
    <group position={[0, -2.3, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh ref={ring}>
        <ringGeometry args={[1.8, 1.84, 128]} />
        <meshBasicMaterial color={color} transparent opacity={0.5} />
      </mesh>
      <mesh>
        <ringGeometry args={[2.4, 2.42, 128]} />
        <meshBasicMaterial color={color} transparent opacity={0.2} />
      </mesh>
    </group>
  )
}

export default function ProjectStage({ project }: { project: ProjectItem }) {
  const wrap = useRef<HTMLDivElement>(null)
  const visible = useInViewport(wrap)
  const reduced = usePrefersReducedMotion()
  const [a] = STAGE_COLORS[project.shape]
  // Mount each visual the first time it is shown, then keep it (no re-compiling shaders on every swap)
  const [seen, setSeen] = useState<Shape[]>([project.shape])
  if (!seen.includes(project.shape)) setSeen([...seen, project.shape])

  return (
    <div ref={wrap} className="absolute inset-0">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0.6, 7.4], fov: 42 }}
        frameloop={visible && !reduced ? 'always' : 'demand'}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.5} />
        <pointLight position={[4, 4, 4]} intensity={40} color={a} />
        <pointLight position={[-4, -2, 3]} intensity={20} color="#ffffff" />
        <Float speed={1.6} floatIntensity={0.4} rotationIntensity={0.1}>
          {seen.map((sh) => (
            <Visual key={sh} shape={sh} active={sh === project.shape} />
          ))}
        </Float>
        <Pedestal color={a} />
        <Sparkles count={30} scale={[6, 4, 4]} size={2} speed={0.4} color={a} />
      </Canvas>
    </div>
  )
}
