import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { ArrowUpRight, Github, GitFork, Star } from 'lucide-react'
import { PROFILE } from '../data/profile'
import SectionHeading from './SectionHeading'

interface Repo {
  name: string
  description: string | null
  language: string | null
  stargazers_count: number
  forks_count: number
  html_url: string
  homepage: string | null
  fork: boolean
  pushed_at: string
}

interface User {
  public_repos: number
  followers: number
  avatar_url: string
  bio: string | null
}

const LANG_COLOR: Record<string, string> = {
  TypeScript: '#3178c6',
  JavaScript: '#f1e05a',
  Python: '#3572A5',
  HTML: '#e34c26',
  MDX: '#fcb32c',
}

const HIDE = new Set(['nikhilportfolio', 'docs', 'wa-frontend', 'docsync'])

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`GitHub ${res.status}`)
  return res.json()
}

function prettify(name: string) {
  return name.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}

function timeAgo(iso: string) {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000)
  if (days < 1) return 'today'
  if (days < 30) return `${days}d ago`
  if (days < 365) return `${Math.floor(days / 30)}mo ago`
  return `${Math.floor(days / 365)}y ago`
}

export default function GitHubActivity() {
  const user = useQuery({
    queryKey: ['gh-user'],
    queryFn: () => getJson<User>(`https://api.github.com/users/${PROFILE.githubUser}`),
    staleTime: 1000 * 60 * 30,
    retry: 0,
  })
  const repos = useQuery({
    queryKey: ['gh-repos'],
    queryFn: () => getJson<Repo[]>(`https://api.github.com/users/${PROFILE.githubUser}/repos?per_page=100&sort=pushed`),
    staleTime: 1000 * 60 * 30,
    retry: 0,
  })

  const list = (repos.data ?? []).filter((r) => !r.fork && r.description && !HIDE.has(r.name)).slice(0, 6)
  const langs = (repos.data ?? []).reduce<Record<string, number>>((acc, r) => {
    if (r.language) acc[r.language] = (acc[r.language] ?? 0) + 1
    return acc
  }, {})
  const totalLang = Object.values(langs).reduce((a, b) => a + b, 0)

  return (
    <section id="github" className="relative py-28 border-t border-gray-900/60">
      <div className="container mx-auto px-6 relative z-10 max-w-6xl">
        <SectionHeading eyebrow="Open source" title="LIVE FROM GITHUB" subtitle="Recently pushed repositories, fetched live from my GitHub profile." />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Profile card */}
          <motion.a
            href={PROFILE.github}
            target="_blank"
            rel="noreferrer"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="group relative p-6 rounded-2xl border border-white/5 bg-gray-900/40 text-left overflow-hidden hover:border-cyan-400/30 transition-colors"
          >
            <div className="absolute -top-20 -right-20 w-56 h-56 bg-cyan-500/10 rounded-full blur-3xl group-hover:bg-cyan-500/20 transition-colors" />
            <div className="relative flex items-center gap-4 mb-5">
              <img src={user.data?.avatar_url ?? '/nikhil-icon.png'} alt="GitHub avatar" className="w-14 h-14 rounded-xl border border-white/10 object-cover" />
              <div>
                <p className="font-display font-bold text-white">@{PROFILE.githubUser}</p>
                <p className="text-xs font-mono text-slate-500 flex items-center gap-1">
                  <Github size={12} /> github.com
                </p>
              </div>
              <ArrowUpRight className="ml-auto text-slate-500 group-hover:text-cyan-400 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-all" size={18} />
            </div>
            <p className="relative text-sm text-slate-400 leading-relaxed mb-6">
              {user.data?.bio ?? 'Full Stack Engineer | React • TypeScript • Node.js • Next JS | PostgreSQL • MongoDB'}
            </p>
            <div className="relative grid grid-cols-2 gap-3 mb-6">
              <div className="p-3 rounded-lg bg-white/[0.03] border border-white/5">
                <p className="text-2xl font-display font-black text-white">{user.data?.public_repos ?? '25'}</p>
                <p className="text-[10px] font-mono uppercase tracking-wider text-slate-500">Public repos</p>
              </div>
              <div className="p-3 rounded-lg bg-white/[0.03] border border-white/5">
                <p className="text-2xl font-display font-black text-white">{Object.keys(langs).length || 5}</p>
                <p className="text-[10px] font-mono uppercase tracking-wider text-slate-500">Languages</p>
              </div>
            </div>
            {totalLang > 0 && (
              <div className="relative">
                <div className="flex h-2 rounded-full overflow-hidden mb-3">
                  {Object.entries(langs).map(([l, n]) => (
                    <motion.span
                      key={l}
                      initial={{ width: 0 }}
                      whileInView={{ width: `${(n / totalLang) * 100}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 1, ease: 'easeOut' }}
                      style={{ background: LANG_COLOR[l] ?? '#64748b' }}
                    />
                  ))}
                </div>
                <div className="flex flex-wrap gap-x-3 gap-y-1">
                  {Object.entries(langs).map(([l, n]) => (
                    <span key={l} className="text-[11px] font-mono text-slate-400 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full" style={{ background: LANG_COLOR[l] ?? '#64748b' }} />
                      {l} {Math.round((n / totalLang) * 100)}%
                    </span>
                  ))}
                </div>
              </div>
            )}
          </motion.a>

          {/* Repo grid */}
          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {repos.isLoading &&
              Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-36 rounded-xl border border-white/5 bg-gray-900/40 animate-pulse" />)}
            {repos.isError && (
              <div className="sm:col-span-2 p-6 rounded-xl border border-white/5 bg-gray-900/40 text-sm text-slate-400 text-left">
                GitHub is rate-limiting requests right now.{' '}
                <a href={PROFILE.github} target="_blank" rel="noreferrer" className="text-cyan-400 hover:underline">
                  Browse the repositories on GitHub
                </a>
                .
              </div>
            )}
            {list.map((r, i) => (
              <motion.a
                key={r.name}
                href={r.html_url}
                target="_blank"
                rel="noreferrer"
                initial={{ opacity: 0, y: 25, scale: 0.96 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.06 }}
                whileHover={{ y: -4 }}
                className="group p-5 rounded-xl border border-white/5 bg-gray-900/40 text-left flex flex-col hover:border-cyan-400/25 transition-colors"
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <p className="font-display font-bold text-white text-sm leading-snug group-hover:text-cyan-300 transition-colors line-clamp-1">{prettify(r.name)}</p>
                  <ArrowUpRight size={15} className="text-slate-600 group-hover:text-cyan-400 shrink-0 transition-colors" />
                </div>
                <p className="text-xs text-slate-400 leading-relaxed line-clamp-3 mb-4">{r.description}</p>
                <div className="mt-auto flex items-center gap-4 text-[11px] font-mono text-slate-500">
                  {r.language && (
                    <span className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full" style={{ background: LANG_COLOR[r.language] ?? '#64748b' }} />
                      {r.language}
                    </span>
                  )}
                  <span className="flex items-center gap-1"><Star size={11} />{r.stargazers_count}</span>
                  <span className="flex items-center gap-1"><GitFork size={11} />{r.forks_count}</span>
                  <span className="ml-auto">{timeAgo(r.pushed_at)}</span>
                </div>
              </motion.a>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
