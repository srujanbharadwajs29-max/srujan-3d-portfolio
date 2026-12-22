import { motion } from 'framer-motion'
import { BookOpen, Building2, Code2, Cpu, GraduationCap, Layers } from 'lucide-react'
import { PROFILE } from '../data/portfolioData'
import { CyberRobot3D } from './CyberRobot3D'
import { MechBattleArena } from './MechBattleArena'

const FOCUS_PILLARS = [
  {
    icon: Cpu,
    title: 'Artificial Intelligence',
    description: 'Deep learning, computer vision, and explainable model experimentation for practical problems.',
    accent: 'text-cyan-300 border-cyan-400/25 bg-cyan-500/10',
  },
  {
    icon: Layers,
    title: 'Machine Learning',
    description: 'Data preprocessing, predictive modeling, evaluation pipelines, and interactive dashboards.',
    accent: 'text-emerald-300 border-emerald-400/25 bg-emerald-500/10',
  },
  {
    icon: Code2,
    title: 'Software & Full Stack',
    description: 'Building desktop applications in Java & MySQL and modern web interfaces using React.',
    accent: 'text-purple-300 border-purple-400/25 bg-purple-500/10',
  },
] as const

export function AboutEducationSection() {
  return (
    <>
      {/* 01 // ABOUT SECTION */}
      <section id="about" className="relative px-4 py-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6 }}
            className="mb-14 max-w-2xl"
          >
            <p className="font-mono-tech text-xs font-medium tracking-[0.22em] text-cyan-300">
              01 // ABOUT
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-[0.06em] text-white sm:text-4xl">
              WHO I AM
            </h2>
            <div className="mt-4 h-px w-24 bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-500" />
          </motion.div>

          {/* Auto-triggered 2.4s KUKA-X6 vs VALKYRIE-01 Laser vs Spray Battle Clash! */}
          <MechBattleArena />

          <div className="grid gap-8 lg:grid-cols-12">
            {/* Futuristic 3D Profile Card */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.65 }}
              className="glass-panel glass-card-hover flex flex-col justify-between rounded-3xl p-6 lg:col-span-5"
            >
              <CyberRobot3D
                variant="robot-arm"
                className="h-64 w-full"
                interactiveHint="KUKA-X6 · CLICK TO CLAMP"
                ariaLabel="KUKA-X6 6-axis industrial robotic manipulator"
              />

              <dl className="mt-4 space-y-3 text-sm">
                <div className="rounded-2xl border border-white/8 bg-white/[0.025] px-4 py-3">
                  <dt className="font-mono-tech text-[10px] tracking-[0.18em] text-slate-400">
                    FULL NAME
                  </dt>
                  <dd className="mt-1 font-heading font-bold text-white">
                    {PROFILE.fullName}
                  </dd>
                </div>
                <div className="rounded-2xl border border-white/8 bg-white/[0.025] px-4 py-3">
                  <dt className="font-mono-tech text-[10px] tracking-[0.18em] text-slate-400">
                    COLLEGE
                  </dt>
                  <dd className="mt-1 font-medium text-white">
                    {PROFILE.college}
                  </dd>
                </div>
                <div className="rounded-2xl border border-white/8 bg-white/[0.025] px-4 py-3">
                  <dt className="font-mono-tech text-[10px] tracking-[0.18em] text-slate-400">
                    DEGREE &amp; BRANCH
                  </dt>
                  <dd className="mt-1 font-medium text-cyan-100">
                    {PROFILE.degree} in {PROFILE.branch}
                  </dd>
                </div>
                <div className="rounded-2xl border border-cyan-400/20 bg-cyan-500/[0.06] px-4 py-3">
                  <dt className="font-mono-tech text-[10px] tracking-[0.18em] text-cyan-300">
                    CURRENT STATUS
                  </dt>
                  <dd className="mt-1 font-semibold text-white">
                    {PROFILE.academicStatus}
                  </dd>
                </div>
              </dl>
            </motion.div>

            {/* About Statement & Focus Pillars */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.65, delay: 0.1 }}
              className="flex flex-col justify-between gap-6 lg:col-span-7"
            >
              <div className="glass-panel rounded-3xl p-7 sm:p-8">
                <p className="font-mono-tech text-[11px] tracking-[0.18em] text-purple-300">
                  ABOUT ME
                </p>
                <p className="mt-4 text-lg leading-relaxed text-slate-200 sm:text-xl">
                  {PROFILE.aboutMe}
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <span className="rounded-full border border-cyan-400/30 bg-cyan-500/10 px-4 py-1.5 font-mono-tech text-[11px] tracking-[0.12em] text-cyan-200">
                    {PROFILE.philosophy}
                  </span>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                {FOCUS_PILLARS.map((pillar) => {
                  const Icon = pillar.icon
                  return (
                    <motion.div
                      key={pillar.title}
                      whileHover={{ y: -5 }}
                      transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                      className="glass-panel glass-card-hover rounded-2xl p-5"
                    >
                      <div
                        className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border ${pillar.accent}`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <h4 className="mt-4 font-heading text-sm font-semibold text-white">
                        {pillar.title}
                      </h4>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                        {pillar.description}
                      </p>
                    </motion.div>
                  )
                })}
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </>
  )
}

/** Dedicated 04 // EDUCATION SECTION with glowing timeline and 3D crystalline prism. */
export function EducationSection() {
  return (
    <section id="education" className="relative px-4 py-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6 }}
          className="mb-12 max-w-2xl"
        >
          <p className="font-mono-tech text-xs font-medium tracking-[0.22em] text-cyan-300">
            04 // ACADEMIC FOUNDATION
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-[0.06em] text-white sm:text-4xl">
            EDUCATION
          </h2>
          <div className="mt-4 h-px w-24 bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-500" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65 }}
          className="glass-panel relative overflow-hidden rounded-3xl p-7 sm:p-10"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-blue-500/15 blur-3xl"
          />

          <div className="grid items-center gap-8 lg:grid-cols-12">
            {/* Glowing Timeline Panel */}
            <div className="relative lg:col-span-8">
              <div className="flex items-start gap-6">
                <div className="relative flex flex-col items-center">
                  <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-400/50 bg-gradient-to-br from-cyan-500/20 to-blue-600/20 text-cyan-200 shadow-[0_0_28px_rgba(0,229,255,0.28)]">
                    <GraduationCap className="h-7 w-7" />
                    <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-cyan-300 shadow-[0_0_12px_#00e5ff]" />
                  </div>
                  <div className="mt-3 h-24 w-[2px] bg-gradient-to-b from-cyan-400/80 via-blue-500/40 to-transparent" />
                </div>

                <div className="flex-1">
                  <span className="inline-block rounded-full border border-cyan-400/35 bg-cyan-500/10 px-3.5 py-1 font-mono-tech text-[10px] font-semibold tracking-[0.18em] text-cyan-200">
                    {PROFILE.academicStatus.toUpperCase()}
                  </span>

                  <h3 className="mt-4 font-display text-xl font-bold tracking-[0.05em] text-white sm:text-3xl">
                    {PROFILE.college}
                  </h3>

                  <div className="mt-4 flex flex-col gap-2.5 text-sm text-slate-200 sm:flex-row sm:flex-wrap sm:items-center sm:gap-5 sm:text-base">
                    <span className="inline-flex items-center gap-2">
                      <BookOpen className="h-4 w-4 text-purple-300" />
                      {PROFILE.degree}
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <Building2 className="h-4 w-4 text-emerald-300" />
                      {PROFILE.branch}
                    </span>
                  </div>

                  {/* Subtle glowing milestone node line */}
                  <div className="mt-8 flex items-center gap-3">
                    <span className="h-2.5 w-2.5 rounded-full bg-cyan-400 shadow-[0_0_12px_#00e5ff]" />
                    <div className="h-px flex-1 bg-gradient-to-r from-cyan-400/60 via-blue-400/35 to-purple-500/40" />
                    <span className="font-mono-tech text-[11px] tracking-[0.14em] text-cyan-200">
                      CURRENTLY PURSUING
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive 3D Android Head Bust with scanning neural visor */}
            <div className="lg:col-span-4">
              <CyberRobot3D
                variant="holo-head"
                className="h-64 w-full"
                interactiveHint="SYNAPSE-IX · TRACKS CURSOR"
                ariaLabel="Synapse-IX exposed-chassis cybernetic android bust"
              />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
