import { lazy, Suspense, useEffect, useState } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowRight, Download, Github, Linkedin, Sparkles } from 'lucide-react'
import { PROFILE, ROLES } from '../data/profile'

const HeroScene = lazy(() => import('./three/HeroScene'))

const LINES = [
  { text: 'I BUILD SCALABLE', className: 'text-glow-gradient' },
  { text: 'SAAS PRODUCTS', className: 'text-blue-cyan-gradient' },
  { text: 'THAT SHIP.', className: 'text-glow-gradient' },
]

const QUICK_STATS = [
  { value: '4+', label: 'Years' },
  { value: '2', label: 'SaaS built from scratch' },
  { value: '-30%', label: 'Page load' },
]

function useTypewriter(words: string[]) {
  const [index, setIndex] = useState(0)
  const [text, setText] = useState('')
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const full = words[index]
    let delay = deleting ? 30 : 70
    if (!deleting && text === full) delay = 1800
    if (deleting && text === '') delay = 400
    const t = setTimeout(() => {
      if (!deleting && text === full) return setDeleting(true)
      if (deleting && text === '') {
        setDeleting(false)
        setIndex((i) => (i + 1) % words.length)
        return
      }
      setText(full.substring(0, text.length + (deleting ? -1 : 1)))
    }, delay)
    return () => clearTimeout(t)
  }, [text, deleting, index, words])

  return text
}

export default function Hero({ ready = true }: { ready?: boolean }) {
  const role = useTypewriter(ROLES)
  const { scrollY } = useScroll()
  const sceneY = useTransform(scrollY, [0, 700], [0, 140])
  const textY = useTransform(scrollY, [0, 700], [0, -60])
  const fade = useTransform(scrollY, [0, 500], [1, 0])

  const scrollTo = (id: string) => document.querySelector(id)?.scrollIntoView({ behavior: 'smooth' })

  return (
    <section id="hero" className="relative min-h-screen flex items-center pt-28 pb-16 overflow-hidden">
      <div className="absolute inset-0 bg-grid-pattern opacity-60 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none animate-pulse-slow" />

      <div className="container mx-auto px-6 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Text */}
        <motion.div style={{ y: textY, opacity: fade }} className="lg:col-span-6 text-left space-y-7">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={ready ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/5 text-xs text-emerald-300 font-mono"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
            </span>
            Open to Senior Full Stack roles
          </motion.div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl xl:text-7xl font-display font-black tracking-tight leading-[1.02] text-white">
            {LINES.map((line, li) => (
              <span key={li} className="block overflow-hidden pb-1">
                <motion.span
                  className={`block ${line.className}`}
                  initial={{ y: '110%', rotateX: -60, opacity: 0 }}
                  animate={ready ? { y: '0%', rotateX: 0, opacity: 1 } : undefined}
                  transition={{ duration: 0.9, delay: 0.15 + li * 0.12, ease: [0.16, 1, 0.3, 1] }}
                  style={{ transformOrigin: 'bottom', transformPerspective: 600 }}
                >
                  {line.text}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.div
            initial={{ opacity: 0 }}
            animate={ready ? { opacity: 1 } : undefined}
            transition={{ delay: 0.6 }}
            className="h-8 flex items-center gap-2 font-mono text-lg md:text-xl"
          >
            <span className="text-slate-500">&gt;</span>
            <span className="text-cyan-400 font-bold">{role}</span>
            <span className="w-2.5 h-6 bg-cyan-400 animate-pulse" />
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={ready ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.6, delay: 0.7 }}
            className="text-base md:text-lg text-slate-400 max-w-xl leading-relaxed"
          >
            Hi, I'm <span className="text-white font-semibold">{PROFILE.name}</span>. I take SaaS platforms from zero to
            production with React, Node.js, TypeScript and the cloud. Most recently I built{' '}
            <span className="text-cyan-300">Pyngyn</span> and <span className="text-emerald-300">ClientSpace</span>.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={ready ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.6, delay: 0.8 }}
            className="flex flex-col sm:flex-row gap-4 pt-2"
          >
            <button
              onClick={() => scrollTo('#projects')}
              className="group relative flex items-center justify-center gap-2 px-6 py-3.5 bg-blue-600 text-white font-bold rounded-lg shadow-lg shadow-blue-600/30 overflow-hidden"
            >
              <span className="absolute inset-0 -translate-x-full group-hover:translate-x-0 bg-gradient-to-r from-blue-500 to-cyan-500 transition-transform duration-500 ease-out" />
              <span className="relative">View Projects</span>
              <ArrowRight size={16} className="relative transition-transform duration-300 group-hover:translate-x-1" />
            </button>
            <a
              href={PROFILE.resume}
              download="Nikhil_Kumar_Jain_Resume.pdf"
              className="group flex items-center justify-center gap-2 px-6 py-3.5 bg-gray-900/60 text-slate-200 hover:text-white font-bold rounded-lg border border-gray-800 hover:border-cyan-400/40 transition-all duration-300"
            >
              <Download size={16} className="transition-transform duration-300 group-hover:translate-y-0.5" />
              Download Resume
            </a>
            <div className="flex items-center gap-2 sm:ml-2">
              <a href={PROFILE.github} target="_blank" rel="noreferrer" aria-label="GitHub" className="p-3 rounded-lg border border-white/5 bg-gray-900/40 text-slate-400 hover:text-white hover:border-white/20 transition-all">
                <Github size={18} />
              </a>
              <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="p-3 rounded-lg border border-white/5 bg-gray-900/40 text-slate-400 hover:text-cyan-400 hover:border-cyan-400/30 transition-all">
                <Linkedin size={18} />
              </a>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={ready ? { opacity: 1 } : undefined}
            transition={{ delay: 1 }}
            className="flex gap-8 pt-4 border-t border-white/5 max-w-lg"
          >
            {QUICK_STATS.map((s) => (
              <div key={s.label}>
                <div className="text-2xl md:text-3xl font-display font-black text-white">{s.value}</div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-slate-500">{s.label}</div>
              </div>
            ))}
          </motion.div>
        </motion.div>

        {/* 3D scene */}
        <motion.div
          style={{ y: sceneY }}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={ready ? { opacity: 1, scale: 1 } : undefined}
          transition={{ duration: 1.2, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6 relative h-[380px] sm:h-[460px] lg:h-[620px]"
        >
          <div className="absolute inset-[15%] rounded-full bg-gradient-to-tr from-blue-600/30 to-cyan-400/20 blur-3xl" />
          <Suspense fallback={null}>
            <HeroScene />
          </Suspense>

          {/* Floating profile badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={ready ? { opacity: 1, y: 0 } : undefined}
            transition={{ delay: 1.2 }}
            className="absolute bottom-6 left-2 sm:left-6 glass-card rounded-xl px-3 py-2.5 flex items-center gap-3 animate-float pointer-events-none"
          >
            <img src="/favicon-192.png" alt="Nikhil Kumar Jain" className="w-11 h-11 rounded-full object-cover bg-gradient-to-br from-cyan-500/30 to-blue-600/30 border border-white/10" />
            <div className="text-left">
              <p className="text-sm font-bold text-white leading-tight">Nikhil Kumar Jain</p>
              <p className="text-[11px] font-mono text-cyan-400">Full Stack · MERN · AI</p>
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={ready ? { opacity: 1, y: 0 } : undefined}
            transition={{ delay: 1.4 }}
            className="absolute top-8 right-2 sm:right-8 glass-card rounded-lg px-3 py-2 text-[11px] font-mono text-slate-300 pointer-events-none animate-float"
            style={{ animationDelay: '1.5s' }}
          >
            <Sparkles size={12} className="inline mr-1.5 text-amber-400" />
            Shipping with AI-assisted dev
          </motion.div>
        </motion.div>
      </div>

      {/* Scroll cue */}
      <motion.button
        onClick={() => scrollTo('#about')}
        style={{ opacity: fade }}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 hidden md:flex flex-col items-center gap-2 text-[10px] font-mono tracking-[0.3em] text-slate-500"
        aria-label="Scroll to About"
      >
        SCROLL
        <span className="w-5 h-8 rounded-full border border-slate-600 flex justify-center pt-1.5">
          <span className="w-1 h-1.5 rounded-full bg-cyan-400 animate-bounce" />
        </span>
      </motion.button>
    </section>
  )
}
