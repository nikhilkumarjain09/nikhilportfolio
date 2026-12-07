import { useRef } from 'react'
import { motion, useScroll, useSpring } from 'framer-motion'
import { ArrowUpRight, Briefcase, Calendar, CheckCircle2 } from 'lucide-react'
import { EXPERIENCES } from '../data/profile'
import SectionHeading from './SectionHeading'

export default function Experience() {
  const timelineRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: timelineRef, offset: ['start 70%', 'end 60%'] })
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })

  return (
    <section id="experience" className="relative py-28 border-t border-gray-900/60 overflow-hidden">
      <div className="container mx-auto px-6 relative z-10">
        <SectionHeading eyebrow="Career" title="PROFESSIONAL HISTORY" subtitle="Four years of taking products from first commit to paying customers." />

        <div ref={timelineRef} className="relative max-w-5xl mx-auto pl-10 md:pl-14">
          {/* Track + scroll-driven fill */}
          <div className="absolute top-0 bottom-0 left-[15px] md:left-[23px] w-[2px] bg-white/5 rounded-full" />
          <motion.div
            style={{ scaleY: fill }}
            className="absolute top-0 bottom-0 left-[15px] md:left-[23px] w-[2px] origin-top rounded-full bg-gradient-to-b from-cyan-400 via-blue-500 to-violet-500 shadow-[0_0_12px_rgba(34,211,238,0.6)]"
          />

          <div className="space-y-14">
            {EXPERIENCES.map((exp, index) => (
              <motion.div
                key={exp.role + exp.period}
                initial={{ opacity: 0, x: 60, rotateY: -15 }}
                whileInView={{ opacity: 1, x: 0, rotateY: 0 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformPerspective: 1200 }}
                className="relative"
              >
                {/* Node */}
                <motion.div
                  initial={{ scale: 0 }}
                  whileInView={{ scale: 1 }}
                  viewport={{ once: true, margin: '-80px' }}
                  transition={{ type: 'spring', stiffness: 300, damping: 15, delay: 0.2 }}
                  className="absolute -left-[38px] md:-left-[46px] top-1 w-8 h-8 rounded-full bg-gray-950 border-2 border-cyan-400 flex items-center justify-center shadow-lg shadow-cyan-400/30 z-10"
                >
                  <Briefcase size={12} className="text-cyan-400" />
                  {index === 0 && <span className="absolute inset-0 rounded-full border-2 border-cyan-400 animate-ping" />}
                </motion.div>

                <div className="group grid grid-cols-1 md:grid-cols-12 gap-5 p-6 md:p-7 rounded-2xl border border-white/5 bg-gray-900/40 hover:border-cyan-400/20 transition-colors duration-500 text-left">
                  <div className="md:col-span-4">
                    <div className="inline-flex items-center gap-1.5 mb-3 px-2.5 py-1 text-xs font-bold font-mono rounded bg-gray-950 border border-white/5 text-slate-400">
                      <Calendar size={12} /> {exp.period}
                    </div>
                    <h3 className="text-lg font-bold font-display text-white leading-snug">{exp.role}</h3>
                    <p className="text-sm font-semibold text-cyan-400 mt-1">{exp.company}</p>
                    {exp.product && (
                      <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                        {exp.product}
                        {exp.link && (
                          <a href={exp.link} target="_blank" rel="noreferrer" className="inline-flex items-center ml-1 text-emerald-400 hover:text-emerald-300">
                            Live <ArrowUpRight size={11} />
                          </a>
                        )}
                      </p>
                    )}
                    <div className="flex flex-wrap gap-1.5 mt-4">
                      {exp.tech.map((t) => (
                        <span key={t} className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-500/5 border border-blue-500/15 text-blue-300">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="md:col-span-8">
                    <p className="text-sm text-slate-300 mb-4 leading-relaxed">{exp.description}</p>
                    <ul className="space-y-2.5">
                      {exp.highlights.map((h, i) => (
                        <motion.li
                          key={i}
                          initial={{ opacity: 0, y: 8 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true }}
                          transition={{ delay: 0.3 + i * 0.07 }}
                          className="flex items-start gap-2.5 text-slate-400 text-sm"
                        >
                          <CheckCircle2 className="text-cyan-400 shrink-0 mt-0.5" size={14} />
                          <span className="leading-normal">{h}</span>
                        </motion.li>
                      ))}
                    </ul>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
