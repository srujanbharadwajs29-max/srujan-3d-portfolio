import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowUpRight,
  ExternalLink,
  PlayCircle,
  RefreshCw,
  Search,
  Sparkles,
  Star,
} from 'lucide-react'
import { GitHubIcon } from './GitHubIcon'
import {
  PROFILE,
  VERIFIED_PROJECTS,
  type GitHubRepoSummary,
  type PortfolioProject,
  type ProjectCategory,
} from '../data/portfolioData'
import { ProjectArtwork } from './ProjectArtwork'

const FILTER_CATEGORIES: ProjectCategory[] = [
  'All',
  'AI & ML',
  'Full Stack & Web',
  'Java & Desktop',
  'Public GitHub Repos',
]

function ProjectTiltCard({ project }: { project: PortfolioProject }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, hovering: false })

  // Prioritize working live demo if available, otherwise real GitHub repository,
  // otherwise fallback to the user's real GitHub repositories tab (never invent a URL).
  const primaryHref = project.liveDemoUrl || project.repoUrl || PROFILE.githubReposUrl
  const primaryLabel = project.liveDemoUrl
    ? 'VIEW LIVE DEMO'
    : project.repoUrl
      ? 'VIEW PROJECT'
      : 'EXPLORE REPOS'

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width
    const py = (e.clientY - rect.top) / rect.height
    setTilt({
      rx: -(py - 0.5) * 9,
      ry: (px - 0.5) * 10,
      gx: px * 100,
      gy: py * 100,
      hovering: true,
    })
  }

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, hovering: false })
  }

  const handleCardKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      window.open(primaryHref, '_blank', 'noopener,noreferrer')
    }
  }

  const openPrimary = () => {
    window.open(primaryHref, '_blank', 'noopener,noreferrer')
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={openPrimary}
      onKeyDown={handleCardKeyDown}
      role="link"
      tabIndex={0}
      aria-label={`${project.title} — ${primaryLabel}`}
      style={{
        transform: `perspective(1100px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateZ(${tilt.hovering ? 6 : 0}px)`,
        transition: tilt.hovering ? 'transform 0.08s linear' : 'transform 0.42s ease',
      }}
      className="group glass-panel glass-card-hover relative flex h-full cursor-pointer flex-col overflow-hidden rounded-3xl p-5 outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
    >
      {/* Dynamic cursor-tracked specular lighting sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-3xl transition-opacity duration-300"
        style={{
          opacity: tilt.hovering ? 1 : 0,
          background: `radial-gradient(360px circle at ${tilt.gx}% ${tilt.gy}%, rgba(0, 229, 255, 0.14), rgba(168, 85, 247, 0.05) 35%, transparent 65%)`,
        }}
      />
      {/* Preview Image / Futuristic Schematic */}
      <ProjectArtwork
        artwork={project.artwork}
        title={project.title}
        previewImageUrl={project.previewImageUrl}
      />

      {/* Metadata Badges */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono-tech text-[10px] tracking-[0.12em] ${
            project.liveDemoUrl
              ? 'border-emerald-400/45 bg-emerald-500/12 text-emerald-200'
              : project.repoUrl
                ? 'border-cyan-400/40 bg-cyan-500/10 text-cyan-200'
                : 'border-purple-400/35 bg-purple-500/10 text-purple-200'
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              project.liveDemoUrl
                ? 'bg-emerald-400'
                : project.repoUrl
                  ? 'bg-cyan-400'
                  : 'bg-purple-400'
            }`}
          />
          {project.sourceLabel.toUpperCase()}
        </span>

        <div className="flex items-center gap-2 font-mono-tech text-[10px] text-slate-400">
          {typeof project.stars === 'number' && project.stars > 0 && (
            <span className="inline-flex items-center gap-1 text-amber-300">
              <Star className="h-3 w-3 fill-amber-300" />
              {project.stars}
            </span>
          )}
          <span className="rounded-md bg-white/5 px-2 py-0.5">{project.category}</span>
        </div>
      </div>

      {/* Title & Real Description */}
      <h3 className="mt-3.5 font-heading text-lg font-bold text-white transition-colors group-hover:text-cyan-200">
        {project.title}
      </h3>
      <p className="mt-2 flex-1 text-xs leading-relaxed text-slate-300/90 sm:text-[13px]">
        {project.description}
      </p>

      {/* Verified Technologies */}
      <div className="mt-4 flex flex-wrap gap-1.5">
        {project.technologies.map((tech) => (
          <span
            key={tech}
            className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono-tech text-[10px] text-slate-200"
          >
            {tech}
          </span>
        ))}
      </div>

      {/* Action Buttons (stopPropagation so secondary buttons open their exact target cleanly) */}
      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
        <a
          href={primaryHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400/90 to-teal-300/90 px-4 py-2.5 font-mono-tech text-[11px] font-bold tracking-[0.12em] text-[#04101a] transition hover:from-cyan-300 hover:to-teal-200"
        >
          <span>{primaryLabel}</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>

        {project.liveDemoUrl && project.repoUrl && (
          <a
            href={project.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            aria-label={`Open ${project.title} GitHub repository`}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 font-mono-tech text-[10px] font-semibold tracking-[0.1em] text-slate-200 transition hover:border-cyan-400/50 hover:text-cyan-200"
          >
            <GitHubIcon className="h-3.5 w-3.5" />
            <span>REPO</span>
          </a>
        )}

        {project.demoVideoUrl && (
          <a
            href={project.demoVideoUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            aria-label={`Watch ${project.title} demo video`}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-purple-400/35 bg-purple-500/12 px-3 py-2.5 font-mono-tech text-[10px] font-semibold tracking-[0.1em] text-purple-200 transition hover:border-purple-300 hover:bg-purple-500/22"
          >
            <PlayCircle className="h-3.5 w-3.5" />
            <span>DEMO</span>
          </a>
        )}
      </div>
    </motion.div>
  )
}

export function ProjectsSection() {
  const [projects, setProjects] = useState<PortfolioProject[]>(VERIFIED_PROJECTS)
  const [category, setCategory] = useState<ProjectCategory>('All')
  const [query, setQuery] = useState('')
  const [syncState, setSyncState] = useState<'idle' | 'loading' | 'synced' | 'fallback'>('idle')
  const [liveRepoCount, setLiveRepoCount] = useState<number>(0)

  const syncGitHubRepos = async () => {
    setSyncState('loading')
    try {
      const res = await fetch(PROFILE.githubApiUrl, {
        headers: { Accept: 'application/vnd.github+json' },
      })
      if (!res.ok) throw new Error(`GitHub API HTTP ${res.status}`)
      const repos = (await res.json()) as GitHubRepoSummary[]
      if (!Array.isArray(repos)) throw new Error('Invalid GitHub API response')

      setLiveRepoCount(repos.length)

      // Merge live GitHub API metadata (stars, homepage demo URL, updated_at, description)
      const repoMap = new Map(repos.map((r) => [r.name.toLowerCase(), r]))
      const merged = VERIFIED_PROJECTS.map((proj) => {
        if (!proj.repoName) return proj
        const live = repoMap.get(proj.repoName.toLowerCase())
        if (!live) return proj
        const liveHome = live.homepage && live.homepage.startsWith('http') ? live.homepage : proj.liveDemoUrl
        return {
          ...proj,
          repoUrl: live.html_url || proj.repoUrl,
          liveDemoUrl: liveHome,
          stars: live.stargazers_count,
          updatedAt: live.updated_at,
          sourceLabel: liveHome
            ? ('Live Demo + Repo' as const)
            : proj.sourceLabel,
        }
      })
      setProjects(merged)
      setSyncState('synced')
    } catch {
      // Graceful fallback to verified snapshot when offline or rate-limited
      setSyncState('fallback')
    }
  }

  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        const res = await fetch(PROFILE.githubApiUrl, {
          headers: { Accept: 'application/vnd.github+json' },
        })
        if (!res.ok) throw new Error(`GitHub API HTTP ${res.status}`)
        const repos = (await res.json()) as GitHubRepoSummary[]
        if (!Array.isArray(repos) || !active) return

        setLiveRepoCount(repos.length)
        const repoMap = new Map(repos.map((r) => [r.name.toLowerCase(), r]))
        setProjects(
          VERIFIED_PROJECTS.map((proj) => {
            if (!proj.repoName) return proj
            const live = repoMap.get(proj.repoName.toLowerCase())
            if (!live) return proj
            const liveHome =
              live.homepage && live.homepage.startsWith('http')
                ? live.homepage
                : proj.liveDemoUrl
            return {
              ...proj,
              repoUrl: live.html_url || proj.repoUrl,
              liveDemoUrl: liveHome,
              stars: live.stargazers_count,
              updatedAt: live.updated_at,
              sourceLabel: liveHome ? ('Live Demo + Repo' as const) : proj.sourceLabel,
            }
          })
        )
        setSyncState('synced')
      } catch {
        if (active) setSyncState('fallback')
      }
    }
    void load()
    return () => {
      active = false
    }
  }, [])

  const filteredProjects = useMemo(() => {
    const q = query.trim().toLowerCase()
    return projects.filter((proj) => {
      if (category === 'Public GitHub Repos' && !proj.repoUrl) return false
      if (
        category !== 'All' &&
        category !== 'Public GitHub Repos' &&
        proj.category !== category
      ) {
        return false
      }
      if (!q) return true
      return (
        proj.title.toLowerCase().includes(q) ||
        proj.description.toLowerCase().includes(q) ||
        proj.technologies.some((t) => t.toLowerCase().includes(q)) ||
        (proj.repoName?.toLowerCase().includes(q) ?? false)
      )
    })
  }, [projects, category, query])

  const featuredCount = projects.filter((p) => p.featured).length
  const directRepoCount = projects.filter((p) => Boolean(p.repoUrl)).length

  return (
    <section id="projects" className="relative px-4 py-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Header Row */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end"
        >
          <div className="max-w-2xl">
            <p className="font-mono-tech text-xs font-medium tracking-[0.22em] text-cyan-300">
              03 // INTERACTIVE PROJECT LABORATORY
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-[0.06em] text-white sm:text-4xl">
              PROJECT LABORATORY
            </h2>
            <div className="mt-4 h-px w-24 bg-gradient-to-r from-cyan-400 via-teal-300 to-purple-500" />
            <p className="mt-4 text-sm leading-relaxed text-slate-400 sm:text-base">
              Click any card to launch its live demo (when deployed) or open its real GitHub repository directly in a new tab. Showcasing {featuredCount} featured README projects plus verified live GitHub repositories ({directRepoCount} direct repo links).
            </p>
          </div>

          {/* Live GitHub API Sync Indicator */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-[#080f1f]/75 px-4 py-2 font-mono-tech text-[11px] text-slate-300 backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
              {syncState === 'loading' && <span>SYNCING GITHUB API...</span>}
              {syncState === 'synced' && (
                <span className="text-emerald-300">
                  LIVE SYNCED · {liveRepoCount} PUBLIC REPOS
                </span>
              )}
              {(syncState === 'idle' || syncState === 'fallback') && (
                <span className="text-slate-300">VERIFIED GITHUB SNAPSHOT</span>
              )}
            </div>

            <button
              type="button"
              onClick={() => void syncGitHubRepos()}
              disabled={syncState === 'loading'}
              aria-label="Refresh GitHub repositories"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#080f1f]/75 text-slate-300 transition hover:border-cyan-400/50 hover:text-cyan-200 disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${syncState === 'loading' ? 'animate-spin' : ''}`}
              />
            </button>
          </div>
        </motion.div>

        {/* Filter & Search Toolbar */}
        <div className="glass-panel mb-10 flex flex-col gap-4 rounded-2xl p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            {FILTER_CATEGORIES.map((cat) => {
              const active = category === cat
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-full border px-4 py-2 font-mono-tech text-[11px] font-medium tracking-[0.1em] transition ${
                    active
                      ? 'border-cyan-300 bg-cyan-400/20 text-white shadow-[0_0_20px_rgba(0,229,255,0.28)]'
                      : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              )
            })}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search projects or tech..."
              aria-label="Search projects or technologies"
              className="w-full rounded-xl border border-white/12 bg-[#040914]/90 py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none focus:ring-2 focus:ring-cyan-400/25"
            />
          </div>
        </div>

        {/* Projects Grid */}
        {filteredProjects.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filteredProjects.map((project) => (
              <ProjectTiltCard key={project.id} project={project} />
            ))}
          </div>
        ) : (
          <div className="glass-panel rounded-3xl p-12 text-center">
            <p className="font-heading text-lg font-semibold text-white">
              No projects match &ldquo;{query}&rdquo;
            </p>
            <p className="mt-2 text-sm text-slate-400">
              Try clearing your search term or selecting a different category.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('')
                setCategory('All')
              }}
              className="mt-5 rounded-full border border-cyan-400/40 bg-cyan-500/10 px-5 py-2 font-mono-tech text-xs text-cyan-200 hover:bg-cyan-500/20"
            >
              RESET FILTERS
            </button>
          </div>
        )}

        {/* Direct GitHub Repositories CTA */}
        <div className="mt-10 flex justify-center">
          <a
            href={PROFILE.githubReposUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2.5 rounded-full border border-purple-400/40 bg-purple-500/12 px-7 py-3.5 font-mono-tech text-xs font-semibold tracking-[0.16em] text-purple-100 backdrop-blur-md transition hover:border-purple-300 hover:bg-purple-500/22"
          >
            <GitHubIcon className="h-4 w-4 text-purple-300" />
            <span>VIEW ALL REPOSITORIES ON GITHUB</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </section>
  )
}
