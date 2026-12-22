import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Bot, FileText, FolderGit2, RotateCcw, X } from 'lucide-react'
import { CyberRobot3D } from './CyberRobot3D'
import { GitHubIcon } from './GitHubIcon'
import { PROFILE } from '../data/portfolioData'

interface FloatingRobotCompanionProps {
  onReplayIntro: () => void
}

/**
 * Persistent bottom-right floating 3D AI companion robot that tracks the mouse
 * cursor across the entire portfolio and opens a quick-navigation assistant card.
 */
export function FloatingRobotCompanion({ onReplayIntro }: FloatingRobotCompanionProps) {
  const [open, setOpen] = useState(false)

  const jumpTo = (id: string) => {
    setOpen(false)
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="fixed bottom-3 right-3 z-40 flex flex-col items-end gap-3 no-print lg:bottom-6 lg:right-6">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.92 }}
            transition={{ duration: 0.22 }}
            className="glass-panel w-60 rounded-2xl p-4 shadow-[0_20px_50px_rgba(0,0,0,0.85)]"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
              <div className="flex items-center gap-2 font-mono-tech text-[10px] font-semibold tracking-[0.16em] text-cyan-200">
                <Bot className="h-3.5 w-3.5 text-cyan-300" />
                <span>AI GUIDE BOT</span>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close companion menu"
                className="flex h-6 w-6 items-center justify-center rounded-full text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <p className="mt-2.5 text-[11px] leading-relaxed text-slate-300">
              Aegis-M1 optical recon drone online. Move your mouse to track—click any 3D mech unit to engage!
            </p>

            <div className="mt-3 flex flex-col gap-1.5">
              <button
                type="button"
                onClick={() => jumpTo('projects')}
                className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-left font-mono-tech text-[10px] tracking-[0.12em] text-slate-100 transition hover:border-cyan-400/50 hover:bg-cyan-500/15 hover:text-cyan-200"
              >
                <FolderGit2 className="h-3.5 w-3.5 text-cyan-300" />
                <span>OPEN PROJECTS</span>
              </button>
              <button
                type="button"
                onClick={() => jumpTo('resume')}
                className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-left font-mono-tech text-[10px] tracking-[0.12em] text-slate-100 transition hover:border-purple-400/50 hover:bg-purple-500/15 hover:text-purple-200"
              >
                <FileText className="h-3.5 w-3.5 text-purple-300" />
                <span>DOWNLOAD RESUME</span>
              </button>
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-left font-mono-tech text-[10px] tracking-[0.12em] text-slate-100 transition hover:border-emerald-400/50 hover:bg-emerald-500/15 hover:text-emerald-200"
              >
                <GitHubIcon className="h-3.5 w-3.5 text-emerald-300" />
                <span>GITHUB PROFILE</span>
              </a>
              <button
                type="button"
                onClick={() => {
                  setOpen(false)
                  onReplayIntro()
                }}
                className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-left font-mono-tech text-[10px] tracking-[0.12em] text-slate-100 transition hover:border-cyan-400/50 hover:bg-cyan-500/15 hover:text-cyan-200"
              >
                <RotateCcw className="h-3.5 w-3.5 text-cyan-300" />
                <span>REPLAY VAULT</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Live 3D floating mini robot button */}
      <div
        onClick={() => setOpen((prev) => !prev)}
        className="group relative flex h-16 w-16 items-center justify-center rounded-full border border-cyan-400/40 bg-[#050c1a]/75 shadow-[0_0_28px_rgba(0,229,255,0.28)] backdrop-blur-md transition hover:border-cyan-300 hover:shadow-[0_0_38px_rgba(0,229,255,0.48)] lg:h-24 lg:w-24"
      >
        <CyberRobot3D
          variant="mini-bot"
          className="h-full w-full"
          ariaLabel="Aegis-M1 orbital recon drone guide — click to open quick navigation"
        />
        <span className="pointer-events-none absolute -top-1 right-1 flex h-3 w-3">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-75" />
          <span className="relative inline-flex h-3 w-3 rounded-full bg-cyan-300" />
        </span>
      </div>
    </div>
  )
}
