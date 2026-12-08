import { useMemo, useRef } from 'react'
import { useEffect } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Stars } from '@react-three/drei'
import * as THREE from 'three'
import { usePrefersReducedMotion } from './three/useInViewport'

const waveVertex = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  varying float vElevation;
  void main() {
    vec3 p = position;
    float e = sin(p.x * 0.35 + uTime * 0.6) * 0.45
            + cos(p.y * 0.30 + uTime * 0.45) * 0.45
            + sin((p.x + p.y) * 0.18 + uTime * 0.3 + uScroll * 4.0) * 0.6;
    p.z += e;
    vElevation = e;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = (2.2 + e * 1.2) * (18.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`

const waveFragment = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uScroll;
  varying float vElevation;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float mixAmt = clamp(vElevation * 0.6 + 0.5, 0.0, 1.0);
    vec3 base = mix(uColorA, uColorB, mixAmt);
    vec3 col = mix(base, vec3(0.66, 0.33, 0.97), uScroll * 0.5);
    gl_FragColor = vec4(col, (1.0 - d * 2.0) * 0.55);
  }
`

// Scroll progress cached from a passive listener (avoids forcing layout every frame)
const scrollState = { progress: 0 }
if (typeof window !== 'undefined') {
  const update = () => {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
    scrollState.progress = window.scrollY / max
  }
  window.addEventListener('scroll', update, { passive: true })
  window.addEventListener('resize', update)
}

/** Undulating particle "data ocean" whose hue and phase shift as you scroll. */
function WaveField() {
  const mat = useRef<THREE.ShaderMaterial>(null)
  const group = useRef<THREE.Group>(null)

  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(60, 40, 90, 56)
    return g
  }, [])

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uColorA: { value: new THREE.Color('#1d4ed8') },
      uColorB: { value: new THREE.Color('#22d3ee') },
    }),
    [],
  )

  useFrame((state, delta) => {
    const scroll = scrollState.progress
    if (mat.current) {
      mat.current.uniforms.uTime.value += delta
      mat.current.uniforms.uScroll.value = THREE.MathUtils.damp(mat.current.uniforms.uScroll.value, scroll, 4, delta)
    }
    if (group.current) {
      // Camera glides down & tilts as the page scrolls
      group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, -1.15 + scroll * 0.5, 3, delta)
      group.current.rotation.z = THREE.MathUtils.damp(group.current.rotation.z, state.pointer.x * 0.08, 2, delta)
      group.current.position.y = THREE.MathUtils.damp(group.current.position.y, -4 + scroll * 2, 3, delta)
    }
  })

  return (
    <group ref={group} rotation={[-1.15, 0, 0]} position={[0, -4, 0]}>
      <points geometry={geometry}>
        <shaderMaterial
          ref={mat}
          vertexShader={waveVertex}
          fragmentShader={waveFragment}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  )
}

/** Renders the backdrop at ~30fps: it is slow-moving, so this halves its GPU cost. */
function HalfRate({ enabled }: { enabled: boolean }) {
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    if (!enabled) return
    let id = 0
    let odd = false
    const loop = () => {
      odd = !odd
      if (odd && !document.hidden) invalidate()
      id = requestAnimationFrame(loop)
    }
    id = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(id)
  }, [enabled, invalidate])
  return null
}

function DriftingStars() {
  const ref = useRef<THREE.Group>(null)
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.01
  })
  return (
    <group ref={ref}>
      <Stars radius={60} depth={40} count={1200} factor={3} saturation={0} fade speed={0.6} />
    </group>
  )
}

export default function ThreeBackground() {
  const reduced = usePrefersReducedMotion()
  return (
    <div className="fixed inset-0 z-0 pointer-events-none">
      <Canvas
        dpr={1}
        camera={{ position: [0, 0, 12], fov: 60 }}
        frameloop="demand"
        gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
      >
        <HalfRate enabled={!reduced} />
        <WaveField />
        <DriftingStars />
      </Canvas>
      {/* Vignette to keep text legible */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,#030712_85%)]" />
    </div>
  )
}
