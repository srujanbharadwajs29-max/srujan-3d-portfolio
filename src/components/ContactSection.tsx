import { motion } from 'framer-motion'
import { ArrowUpRight, RotateCcw, Terminal } from 'lucide-react'
import { GitHubIcon } from './GitHubIcon'
import { PROFILE } from '../data/portfolioData'
import { MagneticButton } from './MagneticButton'
import { CyberRobot3D } from './CyberRobot3D'

interface ContactSectionProps {
  onReplayIntro: () => void
}

export function ContactSection({ onReplayIntro }: ContactSectionProps) {
  return (
    <section id="contact" className="relative px-4 pb-16 pt-24 sm:px-6 lg:px-8 no-print">
      <div className="mx-auto max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65 }}
          className="glass-panel relative overflow-hidden rounded-[2rem] p-8 text-center sm:p-14"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-cyan-500/18 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-purple-500/18 blur-3xl"
          />

          <div className="relative flex flex-col items-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-4 py-1.5 font-mono-tech text-[11px] tracking-[0.2em] text-cyan-200">
              <Terminal className="h-3.5 w-3.5" />
              06 // CONNECT
            </span>

            {/* Friendly Waving 3D Hover Companion Bot */}
            <CyberRobot3D
              variant="mini-bot"
              className="my-2 h-56 w-64"
              interactiveHint="AEGIS-M1 · CLICK TO SCAN"
              ariaLabel="Aegis-M1 tactical recon drone — click to engage iris scan"
            />

            <h2 className="mt-2 font-display text-3xl font-bold tracking-[0.06em] text-white sm:text-5xl">
              EXPLORE MY CODE ON <span className="text-gradient-cyber">GITHUB</span>
            </h2>

            <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Browse my public repositories, project source code, notebooks, and experiments directly on my verified GitHub profile.
            </p>

            <p className="mt-4 font-mono-tech text-xs tracking-[0.12em] text-cyan-300/90">
              {PROFILE.githubUrl}
            </p>

            <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
              <MagneticButton>
                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-cyan-400 via-sky-300 to-teal-300 px-8 py-4 font-mono-tech text-xs font-bold tracking-[0.16em] text-[#04101a] shadow-[0_0_32px_rgba(0,229,255,0.38)] transition hover:shadow-[0_0_46px_rgba(0,229,255,0.6)]"
                >
                  <GitHubIcon className="h-4 w-4" />
                  <span>VISIT MY GITHUB</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              </MagneticButton>

              <MagneticButton>
                <button
                  type="button"
                  onClick={onReplayIntro}
                  className="inline-flex items-center gap-2 rounded-full border border-white/18 bg-white/5 px-6 py-4 font-mono-tech text-xs font-semibold tracking-[0.15em] text-slate-100 backdrop-blur-md transition hover:border-cyan-400/50 hover:bg-cyan-500/12 hover:text-cyan-200"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>REPLAY VAULT INTRO</span>
                </button>
              </MagneticButton>
            </div>
          </div>
        </motion.div>

        <footer className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-center text-xs text-slate-400 sm:flex-row sm:text-left">
          <div>
            <p className="font-display text-xs font-semibold tracking-[0.18em] text-white/90">
              {PROFILE.displayName}
            </p>
            <p className="mt-1">
              {PROFILE.college} · {PROFILE.academicStatus}
            </p>
          </div>
          <p className="font-mono-tech text-[10px] tracking-[0.16em] text-slate-500">
            {PROFILE.philosophy.toUpperCase()}
          </p>
        </footer>
      </div>
    </section>
  )
}
