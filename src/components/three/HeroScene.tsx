import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, MeshDistortMaterial, Sparkles } from '@react-three/drei'
import * as THREE from 'three'
import { useInViewport, usePrefersReducedMotion } from './useInViewport'

const TECH_NODES = [
  { color: '#22d3ee', radius: 2.6, speed: 0.45, tilt: 0.3, offset: 0 },
  { color: '#3b82f6', radius: 3.1, speed: -0.35, tilt: -0.5, offset: 2 },
  { color: '#10b981', radius: 2.9, speed: 0.3, tilt: 1.1, offset: 4 },
  { color: '#a855f7', radius: 3.4, speed: -0.25, tilt: 0.8, offset: 1 },
  { color: '#f59e0b', radius: 2.4, speed: 0.55, tilt: -1.0, offset: 3 },
]

function Core() {
  const shell = useRef<THREE.Mesh>(null)
  const inner = useRef<THREE.Mesh>(null)

  useFrame((state, delta) => {
    if (shell.current) {
      shell.current.rotation.x += delta * 0.12
      shell.current.rotation.y += delta * 0.18
    }
    if (inner.current) {
      const s = 1 + Math.sin(state.clock.elapsedTime * 1.4) * 0.03
      inner.current.scale.setScalar(s)
    }
  })

  return (
    <group>
      {/* Liquid energy core */}
      <mesh ref={inner}>
        <icosahedronGeometry args={[1.25, 12]} />
        <MeshDistortMaterial
          color="#0ea5e9"
          emissive="#1d4ed8"
          emissiveIntensity={0.55}
          roughness={0.15}
          metalness={0.6}
          distort={0.38}
          speed={1.8}
        />
      </mesh>
      {/* Wireframe geodesic shell */}
      <mesh ref={shell}>
        <icosahedronGeometry args={[1.85, 1]} />
        <meshBasicMaterial color="#67e8f9" wireframe transparent opacity={0.22} />
      </mesh>
    </group>
  )
}

function OrbitRing({ radius, tilt, color }: { radius: number; tilt: number; color: string }) {
  return (
    <mesh rotation={[Math.PI / 2 + tilt, tilt * 0.4, 0]}>
      <torusGeometry args={[radius, 0.008, 8, 160]} />
      <meshBasicMaterial color={color} transparent opacity={0.35} />
    </mesh>
  )
}

function OrbitingNode({ color, radius, speed, tilt, offset }: (typeof TECH_NODES)[number]) {
  const ref = useRef<THREE.Group>(null)
  useFrame((state) => {
    if (!ref.current) return
    const t = state.clock.elapsedTime * speed + offset
    const v = new THREE.Vector3(Math.cos(t) * radius, 0, Math.sin(t) * radius)
    v.applyEuler(new THREE.Euler(tilt, tilt * 0.4, 0))
    ref.current.position.copy(v)
    ref.current.rotation.x = t
    ref.current.rotation.y = t * 1.3
  })
  return (
    <group ref={ref}>
      <mesh>
        <boxGeometry args={[0.22, 0.22, 0.22]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.4} toneMapped={false} />
      </mesh>
      <mesh>
        <boxGeometry args={[0.34, 0.34, 0.34]} />
        <meshBasicMaterial color={color} wireframe transparent opacity={0.4} />
      </mesh>
    </group>
  )
}

function DataStreams() {
  // Faint arcs connecting the core to the outer orbits
  const lines = useMemo(() => {
    return Array.from({ length: 14 }, (_, i) => {
      const a = (i / 14) * Math.PI * 2
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(Math.cos(a) * 1.8, Math.sin(a * 2) * 1.6, Math.sin(a) * 1.8),
        new THREE.Vector3(Math.cos(a) * 3.2, Math.sin(a * 3) * 0.8, Math.sin(a) * 3.2),
      )
      const geo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(32))
      const mat = new THREE.LineBasicMaterial({ color: i % 2 ? '#3b82f6' : '#22d3ee', transparent: true, opacity: 0.14 })
      return new THREE.Line(geo, mat)
    })
  }, [])
  return (
    <group>
      {lines.map((l, i) => (
        <primitive key={i} object={l} />
      ))}
    </group>
  )
}

function Rig({ children }: { children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null)
  useFrame((state, delta) => {
    if (!ref.current) return
    ref.current.rotation.y = THREE.MathUtils.damp(ref.current.rotation.y, state.pointer.x * 0.6, 3, delta)
    ref.current.rotation.x = THREE.MathUtils.damp(ref.current.rotation.x, -state.pointer.y * 0.35, 3, delta)
  })
  return <group ref={ref}>{children}</group>
}

export default function HeroScene() {
  const wrap = useRef<HTMLDivElement>(null)
  const visible = useInViewport(wrap)
  const reduced = usePrefersReducedMotion()

  return (
    <div ref={wrap} className="absolute inset-0">
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 8.5], fov: 45 }}
        frameloop={visible && !reduced ? 'always' : 'demand'}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <ambientLight intensity={0.35} />
        <pointLight position={[5, 5, 5]} intensity={60} color="#22d3ee" />
        <pointLight position={[-6, -3, 2]} intensity={45} color="#6366f1" />
        <Rig>
          <Float speed={1.6} rotationIntensity={0.4} floatIntensity={0.8}>
            <Core />
          </Float>
          {TECH_NODES.map((n, i) => (
            <group key={i}>
              <OrbitRing radius={n.radius} tilt={n.tilt} color={n.color} />
              <OrbitingNode {...n} />
            </group>
          ))}
          <DataStreams />
          <Sparkles count={70} scale={8} size={2.2} speed={0.35} color="#67e8f9" opacity={0.7} />
        </Rig>
      </Canvas>
    </div>
  )
}
