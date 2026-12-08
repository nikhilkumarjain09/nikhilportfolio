import { lazy, Suspense, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useMotionValueEvent, useScroll, useSpring, useTransform } from 'framer-motion'
import { ArrowUpRight, Github, Radio } from 'lucide-react'
import { PROJECTS, PROFILE, type ProjectItem } from '../data/profile'
import SectionHeading from './SectionHeading'

const ProjectStage = lazy(() => import('./three/ProjectStage'))

const KIND_STYLE: Record<ProjectItem['kind'], string> = {
  'Live Product': 'text-emerald-300 border-emerald-400/30 bg-emerald-400/5',
  'Production SaaS': 'text-violet-300 border-violet-400/30 bg-violet-400/5',
  Engineering: 'text-sky-300 border-sky-400/30 bg-sky-400/5',
}

function ProjectCard({ project, index, tilt = true }: { project: ProjectItem; index: number; tilt?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const mx = useMotionValue(0.5)
  const my = useMotionValue(0.5)
  const rotateX = useSpring(useTransform(my, [0, 1], [6, -6]), { stiffness: 200, damping: 20 })
  const rotateY = useSpring(useTransform(mx, [0, 1], [-6, 6]), { stiffness: 200, damping: 20 })
  const glowBg = useTransform([mx, my], ([x, y]: number[]) => `radial-gradient(280px circle at ${x * 100}% ${y * 100}%, rgba(34,211,238,0.12), transparent 70%)`)

  const onMove = (e: React.MouseEvent) => {
    if (!tilt) return
    const r = ref.current?.getBoundingClientRect()
    if (!r) return
    mx.set((e.clientX - r.left) / r.width)
    my.set((e.clientY - r.top) / r.height)
  }
  const onLeave = () => {
    mx.set(0.5)
    my.set(0.5)
  }

  return (
    <motion.div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={tilt ? { rotateX, rotateY, transformPerspective: 1000 } : undefined}
      className="group relative rounded-2xl p-[1px] h-full"
    >
      <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${project.accent} opacity-50`} />
      <div className="relative rounded-2xl bg-[#060b18] p-6 md:p-8 overflow-hidden h-full flex flex-col">
        <motion.div className="absolute inset-0 pointer-events-none" style={{ background: glowBg }} />

        <div className="relative flex items-start justify-between gap-4 mb-5">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xs font-mono text-slate-500">{String(index + 1).padStart(2, '0')} / {String(PROJECTS.length).padStart(2, '0')}</span>
              <span className={`inline-flex items-center gap-1 text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${KIND_STYLE[project.kind]}`}>
                {project.kind === 'Live Product' && <Radio size={10} className="animate-pulse" />}
                {project.kind}
              </span>
            </div>
            <h3 className="text-2xl md:text-3xl font-display font-black text-white leading-tight">{project.title}</h3>
            <p className={`text-sm md:text-base font-semibold bg-gradient-to-r ${project.accent} bg-clip-text text-transparent mt-1`}>{project.tagline}</p>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            {project.github && (
              <a href={project.github} target="_blank" rel="noreferrer" aria-label={`${project.title} on GitHub`} className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors">
                <Github size={18} />
              </a>
            )}
            {project.demo && (
              <a href={project.demo} target="_blank" rel="noreferrer" aria-label={`${project.title} live`} className="p-2 rounded-lg text-slate-400 hover:text-cyan-300 hover:bg-white/5 transition-colors">
                <ArrowUpRight size={20} />
              </a>
            )}
          </div>
        </div>

        <p className="relative text-sm md:text-base text-slate-400 leading-relaxed mb-6">{project.desc}</p>

        {project.metrics && (
          <div className="relative grid grid-cols-1 sm:grid-cols-3 gap-2 mb-6">
            {project.metrics.map((m) => (
              <span key={m} className="text-xs font-semibold px-3 py-2 rounded-lg bg-white/[0.04] border border-white/10 text-slate-200">
                {m}
              </span>
            ))}
          </div>
        )}

        <div className="relative flex flex-wrap gap-1.5 mt-auto">
          {project.tech.map((t) => (
            <span key={t} className="text-[11px] font-mono px-2 py-0.5 rounded bg-gray-950 border border-white/5 text-slate-400">
              {t}
            </span>
          ))}
        </div>

        {project.demo && (
          <a href={project.demo} target="_blank" rel="noreferrer" className="relative mt-6 inline-flex items-center gap-1.5 self-start text-sm font-bold text-cyan-300 hover:text-white transition-colors">
            Visit live <ArrowUpRight size={15} />
          </a>
        )}
      </div>
    </motion.div>
  )
}

/** Desktop: section pins while scrolling; cards swap in place as a stacked deck and the 3D graphic changes. */
function PinnedShowcase() {
  const trackRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ['start start', 'end end'] })
  const bar = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    const i = Math.min(PROJECTS.length - 1, Math.max(0, Math.floor(v * PROJECTS.length)))
    setActive((prev) => (prev === i ? prev : i))
  })

  const jumpTo = (i: number) => {
    const el = trackRef.current
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY
    const span = el.offsetHeight - window.innerHeight
    window.scrollTo({ top: top + span * ((i + 0.5) / PROJECTS.length), behavior: 'smooth' })
  }

  const current = PROJECTS[active]

  return (
    <div ref={trackRef} style={{ height: `${PROJECTS.length * 80 + 20}vh` }} className="relative hidden lg:block">
      <div className="sticky top-0 h-screen flex items-center">
        <div className="container mx-auto px-6 pt-16">
          <div className="grid grid-cols-12 gap-10 max-w-7xl mx-auto items-center">
            {/* 3D stage */}
            <div className="col-span-5 relative h-[min(68vh,620px)] rounded-3xl border border-white/5 bg-gradient-to-b from-white/[0.03] to-transparent overflow-hidden">
              <div className="absolute inset-0 bg-grid-dots opacity-40" />
              <Suspense fallback={null}>
                <ProjectStage project={current} />
              </Suspense>
              <div className="absolute top-5 left-6 right-6 flex justify-between text-[10px] font-mono tracking-widest text-slate-500 uppercase pointer-events-none">
                <span>{current.kind}</span>
                <span>{current.tech[0]}</span>
              </div>
              <div className="absolute bottom-5 left-6 right-6 pointer-events-none">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={current.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.25 }}
                    className="text-[11px] font-mono text-slate-400"
                  >
                    {current.metrics?.join('  ·  ')}
                  </motion.p>
                </AnimatePresence>
              </div>
            </div>

            {/* Card deck */}
            <div className="col-span-7">
              <div className="relative h-[min(68vh,620px)]" style={{ perspective: 1400 }}>
                {PROJECTS.map((p, i) => {
                  const offset = i - active
                  if (Math.abs(offset) > 1) return null
                  const state =
                    offset === 0
                      ? { y: '0%', scale: 1, opacity: 1, rotateX: 0 }
                      : offset < 0
                        ? { y: `${-3 * Math.min(-offset, 3)}%`, scale: 1 - 0.05 * Math.min(-offset, 3), opacity: offset < -1 ? 0 : 0.18, rotateX: 8 }
                        : { y: '110%', scale: 0.96, opacity: 0, rotateX: -12 }
                  return (
                    <motion.div
                      key={p.id}
                      className="absolute inset-0"
                      style={{ zIndex: 10 + i, transformOrigin: 'top center', pointerEvents: offset === 0 ? 'auto' : 'none' }}
                      initial={offset > 0 ? { y: '110%', opacity: 0, scale: 0.96, rotateX: -12 } : false}
                      animate={state}
                      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <ProjectCard project={p} index={i} tilt={offset === 0} />
                    </motion.div>
                  )
                })}
              </div>

              {/* Progress + nav */}
              <div className="mt-6 flex items-center gap-4">
                <div className="flex gap-2">
                  {PROJECTS.map((p, i) => (
                    <button
                      key={p.id}
                      onClick={() => jumpTo(i)}
                      aria-label={`Show ${p.title}`}
                      className={`h-1.5 rounded-full transition-all duration-500 ${i === active ? 'w-10 bg-cyan-400' : 'w-4 bg-white/15 hover:bg-white/30'}`}
                    />
                  ))}
                </div>
                <div className="flex-1 h-px bg-white/5 relative overflow-hidden">
                  <motion.div style={{ scaleX: bar }} className="absolute inset-0 origin-left bg-gradient-to-r from-cyan-400 to-violet-500" />
                </div>
                <span className="text-[11px] font-mono text-slate-500">SCROLL</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Projects() {
  return (
    <section id="projects" className="relative pt-28 border-t border-gray-900/60">
      <div className="container mx-auto px-6 relative z-10">
        <SectionHeading eyebrow="Selected work" title="REAL PRODUCTS, REAL USERS" subtitle="SaaS products I built and shipped to customers, plus the engineering work behind them." />
      </div>

      <PinnedShowcase />

      {/* Mobile / tablet: simple stacked list */}
      <div className="lg:hidden container mx-auto px-6 grid grid-cols-1 gap-6 pb-10">
        {PROJECTS.map((p, i) => (
          <motion.div key={p.id} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.6 }}>
            <ProjectCard project={p} index={i} tilt={false} />
          </motion.div>
        ))}
      </div>

      <div className="text-center pb-20 pt-6">
        <a href={PROFILE.github} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm font-mono text-slate-400 hover:text-cyan-400 transition-colors">
          <Github size={15} /> More on GitHub <ArrowUpRight size={14} />
        </a>
      </div>
    </section>
  )
}
