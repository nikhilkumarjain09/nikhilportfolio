import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Cloud, Cpu, Database, FlaskConical, Layout, Layers, Server } from 'lucide-react'
import { SKILL_GROUPS, type SkillCategory } from '../data/profile'
import SectionHeading from './SectionHeading'
import { useInViewport, usePrefersReducedMotion } from './three/useInViewport'

const CAT_COLOR: Record<SkillCategory, string> = {
  frontend: '#60a5fa',
  backend: '#a78bfa',
  databases: '#f472b6',
  cloud: '#34d399',
  ai: '#22d3ee',
  testing: '#fbbf24',
}

const ICONS = { all: Layers, frontend: Layout, backend: Server, databases: Database, cloud: Cloud, ai: Cpu, testing: FlaskConical }

/** Interactive 3D tag sphere (CSS 3D, drag to spin). */
function TagSphere({ highlight }: { highlight: SkillCategory | 'all' }) {
  const tags = useMemo(() => SKILL_GROUPS.flatMap((g) => g.skills.map((s) => ({ name: s, cat: g.id }))), [])
  const containerRef = useRef<HTMLDivElement>(null)
  const itemRefs = useRef<(HTMLSpanElement | null)[]>([])
  const rot = useRef({ x: 0.3, y: 0, vx: 0.0012, vy: 0.003 })
  const drag = useRef<{ x: number; y: number } | null>(null)
  const reduced = usePrefersReducedMotion()
  const onScreen = useInViewport(containerRef, '0px')
  const [radius, setRadius] = useState(220)

  // Fibonacci sphere distribution
  const points = useMemo(
    () =>
      tags.map((_, i) => {
        const phi = Math.acos(1 - (2 * (i + 0.5)) / tags.length)
        const theta = Math.PI * (1 + Math.sqrt(5)) * i
        return [Math.cos(theta) * Math.sin(phi), Math.sin(theta) * Math.sin(phi), Math.cos(phi)] as const
      }),
    [tags],
  )

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setRadius(Math.min(260, e.contentRect.width / 2.4)))
    if (containerRef.current) ro.observe(containerRef.current)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    if (!onScreen) return
    let raf = 0
    const tick = () => {
      const r = rot.current
      if (!drag.current) {
        r.x += reduced ? 0 : r.vx
        r.y += reduced ? 0 : r.vy
        r.vx += (0.0012 - r.vx) * 0.02
        r.vy += (0.003 - r.vy) * 0.02
      }
      const cx = Math.cos(r.x), sx = Math.sin(r.x), cy = Math.cos(r.y), sy = Math.sin(r.y)
      points.forEach(([x, y, z], i) => {
        const el = itemRefs.current[i]
        if (!el) return
        // rotate around Y then X
        const x1 = x * cy + z * sy
        const z1 = -x * sy + z * cy
        const y2 = y * cx - z1 * sx
        const z2 = y * sx + z1 * cx
        const scale = (z2 + 2) / 3
        el.style.transform = `translate3d(${x1 * radius}px, ${y2 * radius}px, 0) translate(-50%, -50%) scale(${scale})`
        el.style.opacity = String(0.25 + ((z2 + 1) / 2) * 0.75)
        el.style.zIndex = String(Math.round(z2 * 100) + 100)
      })
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [points, radius, reduced, onScreen])

  const onPointerDown = (e: React.PointerEvent) => {
    drag.current = { x: e.clientX, y: e.clientY }
    ;(e.target as Element).setPointerCapture?.(e.pointerId)
  }
  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag.current) return
    const dx = e.clientX - drag.current.x
    const dy = e.clientY - drag.current.y
    rot.current.y += dx * 0.006
    rot.current.x -= dy * 0.006
    rot.current.vy = dx * 0.0015
    rot.current.vx = -dy * 0.0015
    drag.current = { x: e.clientX, y: e.clientY }
  }
  const onPointerUp = () => (drag.current = null)

  return (
    <div
      ref={containerRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerUp}
      className="relative w-full aspect-square max-w-[560px] mx-auto select-none touch-none cursor-grab active:cursor-grabbing"
      aria-label="Rotating cloud of technical skills"
    >
      <div className="absolute inset-[18%] rounded-full bg-gradient-to-tr from-blue-600/20 via-cyan-400/10 to-emerald-400/10 blur-3xl" />
      <div className="absolute inset-[8%] rounded-full border border-white/5" />
      <div className="absolute inset-[22%] rounded-full border border-dashed border-cyan-400/10 animate-spin-slow" />
      <div className="absolute left-1/2 top-1/2">
        {tags.map((t, i) => {
          const on = highlight === 'all' || highlight === t.cat
          return (
            <span
              key={t.name}
              ref={(el) => {
                itemRefs.current[i] = el
              }}
              className="absolute left-0 top-0 whitespace-nowrap font-mono font-bold text-xs md:text-sm px-2 py-0.5 rounded-md transition-colors duration-500 will-change-transform"
              style={{
                color: on ? CAT_COLOR[t.cat] : 'rgba(148,163,184,0.35)',
                textShadow: on ? `0 0 14px ${CAT_COLOR[t.cat]}80` : 'none',
                background: on && highlight !== 'all' ? `${CAT_COLOR[t.cat]}14` : 'transparent',
              }}
            >
              {t.name}
            </span>
          )
        })}
      </div>
    </div>
  )
}

export default function Skills() {
  const [active, setActive] = useState<SkillCategory | 'all'>('all')
  const groups = active === 'all' ? SKILL_GROUPS : SKILL_GROUPS.filter((g) => g.id === active)
  const tabs: { id: SkillCategory | 'all'; name: string }[] = [{ id: 'all', name: 'All' }, ...SKILL_GROUPS.map((g) => ({ id: g.id, name: g.name }))]

  return (
    <section id="skills" className="relative py-28 border-t border-gray-900/60 overflow-hidden">
      <div className="container mx-auto px-6 relative z-10">
        <SectionHeading eyebrow="Toolbox" title="TECHNICAL STACK" subtitle="Drag the sphere to spin it, or pick a category to light it up." />

        <div className="flex flex-wrap justify-center gap-2 mb-10 max-w-4xl mx-auto">
          {tabs.map((t) => {
            const Icon = ICONS[t.id]
            const on = active === t.id
            return (
              <button
                key={t.id}
                onClick={() => setActive(t.id)}
                className={`relative flex items-center gap-2 px-4 py-2 text-xs md:text-sm font-bold font-mono rounded-lg border transition-colors duration-300 ${
                  on ? 'text-white border-transparent' : 'bg-gray-900/60 border-white/5 text-slate-400 hover:text-white hover:border-slate-700'
                }`}
              >
                {on && <motion.span layoutId="skill-tab" className="absolute inset-0 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 shadow-lg shadow-blue-600/20" transition={{ type: 'spring', stiffness: 400, damping: 30 }} />}
                <Icon size={14} className="relative" />
                <span className="relative">{t.name}</span>
              </button>
            )
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center max-w-6xl mx-auto">
          <motion.div initial={{ opacity: 0, scale: 0.85 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}>
            <TagSphere highlight={active} />
          </motion.div>

          <div className="space-y-4">
            <AnimatePresence mode="popLayout">
              {groups.map((g, gi) => (
                <motion.div
                  key={g.id}
                  layout
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -30 }}
                  transition={{ duration: 0.35, delay: gi * 0.05 }}
                  className="p-5 rounded-xl border border-white/5 bg-gray-900/40 text-left"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <span className="w-2 h-2 rounded-full" style={{ background: CAT_COLOR[g.id], boxShadow: `0 0 10px ${CAT_COLOR[g.id]}` }} />
                    <h3 className="text-sm font-bold font-display text-white uppercase tracking-wider">{g.name}</h3>
                    <span className="text-[10px] font-mono text-slate-500 ml-auto">{g.skills.length}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {g.skills.map((s, si) => (
                      <motion.span
                        key={s}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: gi * 0.05 + si * 0.02 }}
                        whileHover={{ y: -2 }}
                        className="text-xs font-mono px-2.5 py-1 rounded-md border bg-white/[0.02] text-slate-300"
                        style={{ borderColor: `${CAT_COLOR[g.id]}33` }}
                      >
                        {s}
                      </motion.span>
                    ))}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}
