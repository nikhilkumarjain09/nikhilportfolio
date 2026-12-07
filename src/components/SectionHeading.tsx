import { motion } from 'framer-motion'

/** Section title with a per-letter 3D flip-in reveal. */
export default function SectionHeading({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle?: string }) {
  const words = title.split(' ')
  return (
    <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="text-xs font-mono tracking-[0.35em] text-cyan-400 uppercase"
      >
        {eyebrow}
      </motion.p>
      <h2
        className="text-3xl md:text-5xl font-display font-black text-white tracking-tight"
        style={{ perspective: 800 }}
        aria-label={title}
      >
        {words.map((word, wi) => (
          <span key={wi} className="inline-block whitespace-nowrap mr-[0.28em]" aria-hidden>
            {word.split('').map((ch, ci) => (
              <motion.span
                key={ci}
                className="inline-block"
                initial={{ opacity: 0, rotateX: -90, y: 20 }}
                whileInView={{ opacity: 1, rotateX: 0, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.6, delay: (wi * 6 + ci) * 0.025, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformOrigin: 'bottom' }}
              >
                {ch}
              </motion.span>
            ))}
          </span>
        ))}
      </h2>
      <motion.div
        initial={{ width: 0 }}
        whileInView={{ width: 72 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, delay: 0.3 }}
        className="h-1 bg-gradient-to-r from-blue-600 via-cyan-400 to-emerald-400 mx-auto rounded-full"
      />
      {subtitle && (
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="text-slate-400 text-lg"
        >
          {subtitle}
        </motion.p>
      )}
    </div>
  )
}
