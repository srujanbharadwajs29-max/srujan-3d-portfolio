import { motion } from 'framer-motion'
import { ArrowDownRight, ChevronDown, Cpu, FileText, GraduationCap, Sparkles, Wind } from 'lucide-react'
import { PROFILE } from '../data/portfolioData'
import { GitHubIcon } from './GitHubIcon'
import { MagneticButton } from './MagneticButton'
import { CyberRobot3D } from './CyberRobot3D'

interface HeroSectionProps {
  smokeActive: boolean
  smokeTargetRef: React.RefObject<{ x: number; y: number } | null>
  onReplaySmoke: () => void
}

export function HeroSection({ smokeActive, smokeTargetRef, onReplaySmoke }: HeroSectionProps) {
  const scrollTo = (id: string) => {
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <section
      id="home"
      className="relative flex min-h-screen flex-col justify-center px-4 pb-16 pt-28 sm:px-6 lg:px-8"
    >
      <div className="mx-auto grid w-full max-w-7xl items-center gap-8 md:grid-cols-12 md:gap-10">
        {/* Left Hero Typography */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.78, ease: [0.22, 1, 0.36, 1] }}
          className="md:col-span-7"
        >
          <div className="inline-flex items-center gap-2.5 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-4 py-1.5 backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_#00f5a0]" />
            <span className="font-mono-tech text-[11px] font-medium tracking-[0.18em] text-cyan-200">
              {PROFILE.title}
            </span>
          </div>

          <h1 className="mt-6 font-display text-3xl font-extrabold leading-[1.08] tracking-[0.05em] sm:text-4xl lg:text-5xl xl:text-[64px]">
            <span className="text-gradient-cyber">{PROFILE.displayName}</span>
          </h1>

          {/* Clean Pill Education Badges */}
          <div className="mt-6 flex flex-wrap items-center gap-2.5 text-sm text-slate-300">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 font-heading font-medium text-white/95 backdrop-blur-sm">
              <GraduationCap className="h-4 w-4 shrink-0 text-cyan-300" />
              {PROFILE.college}
            </span>
            <span className="inline-flex items-center rounded-full border border-cyan-400/25 bg-cyan-500/8 px-3.5 py-1.5 text-cyan-200/95">
              B.E. in {PROFILE.branch}
            </span>
            <span className="inline-flex items-center rounded-full border border-purple-400/25 bg-purple-500/10 px-3.5 py-1.5 font-mono-tech text-[11px] tracking-[0.12em] text-purple-200">
              {PROFILE.academicStatusShort}
            </span>
          </div>

          <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-300/90 sm:text-lg">
            &ldquo;{PROFILE.heroIntro}&rdquo;
          </p>

          {/* Magnetic Action Buttons */}
          <div className="mt-9 flex flex-wrap items-center gap-3.5">
            <MagneticButton>
              <button
                type="button"
                onClick={() => scrollTo('projects')}
                className="group inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-cyan-400 via-sky-300 to-teal-300 px-7 py-3.5 font-mono-tech text-xs font-bold tracking-[0.16em] text-[#04101a] shadow-[0_0_28px_rgba(0,229,255,0.38)] transition hover:shadow-[0_0_40px_rgba(0,229,255,0.6)]"
              >
                <span>EXPLORE MY PROJECTS</span>
                <ArrowDownRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
              </button>
            </MagneticButton>

            <MagneticButton>
              <button
                type="button"
                onClick={() => scrollTo('resume')}
                className="inline-flex items-center gap-2 rounded-full border border-purple-400/45 bg-purple-500/12 px-6 py-3.5 font-mono-tech text-xs font-semibold tracking-[0.15em] text-purple-100 backdrop-blur-md transition hover:border-purple-300 hover:bg-purple-500/22"
              >
                <FileText className="h-4 w-4 text-purple-300" />
                <span>VIEW RESUME</span>
              </button>
            </MagneticButton>

            <MagneticButton>
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/18 bg-white/5 px-6 py-3.5 font-mono-tech text-xs font-semibold tracking-[0.15em] text-slate-100 backdrop-blur-md transition hover:border-cyan-400/50 hover:bg-cyan-400/10 hover:text-cyan-200"
              >
                <GitHubIcon className="h-4 w-4" />
                <span>GITHUB PROFILE</span>
              </a>
            </MagneticButton>
          </div>
        </motion.div>

        {/* Right Interactive 3D Tactical Humanoid Mech Panel (stays visibly BESIDE text on laptop & desktop!) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
          className="md:col-span-5"
        >
          <div className="relative mx-auto max-w-md">
            <div
              aria-hidden="true"
              className="absolute -inset-4 rounded-3xl bg-gradient-to-tr from-cyan-500/22 via-blue-500/12 to-purple-500/22 blur-2xl"
            />
            <div className="glass-panel relative overflow-hidden rounded-3xl p-4 sm:p-6">
              <div
                aria-hidden="true"
                className="scanline-sweep pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-transparent via-cyan-400/10 to-transparent"
              />

              <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3.5">
                <div className="flex items-center gap-2">
                  <Cpu className="h-4 w-4 text-cyan-300" />
                  <span className="font-mono-tech text-[10px] tracking-[0.16em] text-cyan-200">
                    VALKYRIE_01 // MECH
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onReplaySmoke}
                  title="Trigger Valkyrie-01 smoke name spray"
                  className="inline-flex items-center gap-1 rounded-full border border-cyan-400/35 bg-cyan-500/12 px-2.5 py-0.5 font-mono-tech text-[9.5px] tracking-[0.12em] text-cyan-200 transition hover:border-cyan-300 hover:bg-cyan-400/22"
                >
                  <Wind className="h-3 w-3" />
                  <span>{smokeActive ? 'SPRAYING...' : 'SPRAY NAME'}</span>
                </button>
              </div>

              {/* Live advanced hard-surface 3D tactical humanoid mech */}
              <div data-mech-emitter="valkyrie">
                <CyberRobot3D
                  variant="hero-robot"
                  className="my-2 h-72 w-full sm:h-80"
                  interactiveHint="MOVE MOUSE · CLICK TO ENGAGE"
                  ariaLabel="Valkyrie-01 tactical humanoid mech — move mouse to track, click to engage"
                  sprayActive={smokeActive}
                  sprayTargetRef={smokeTargetRef}
                />
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#040812]/80 p-4 font-mono-tech text-[11px] leading-relaxed">
                <p className="text-slate-500">
                  <span className="text-cyan-400">$</span> identity --verify
                </p>
                <p className="mt-1.5 text-slate-200">
                  <span className="text-purple-300">name:</span> &quot;{PROFILE.fullName}&quot;
                </p>
                <p className="text-slate-200">
                  <span className="text-purple-300">degree:</span> &quot;B.E. CSE (AI)&quot;
                </p>
                <p className="text-slate-200">
                  <span className="text-purple-300">status:</span> &quot;{PROFILE.academicStatusShort}&quot;
                </p>
                <p className="mt-1.5 flex items-center gap-1.5 text-emerald-300">
                  <Sparkles className="h-3.5 w-3.5 shrink-0" />
                  <span>{PROFILE.philosophy}</span>
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Smooth Scroll Indicator */}
      <button
        type="button"
        onClick={() => scrollTo('about')}
        aria-label="Scroll down to About section"
        className="mx-auto mt-10 flex flex-col items-center gap-1.5 font-mono-tech text-[10px] tracking-[0.22em] text-slate-400 transition hover:text-cyan-300 lg:mt-6"
      >
        <span>SCROLL TO EXPLORE</span>
        <ChevronDown className="h-4 w-4 animate-bounce text-cyan-400" />
      </button>
    </section>
  )
}
