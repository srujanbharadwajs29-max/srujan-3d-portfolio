import { useState } from 'react'
import { motion } from 'framer-motion'
import { BrainCircuit, Code2, Database, Globe, Wrench } from 'lucide-react'
import { SKILL_CATEGORIES, type SkillCategory, type SkillItem } from '../data/portfolioData'
import { CyberRobot3D } from './CyberRobot3D'

const CATEGORY_ICONS: Record<SkillCategory, typeof Code2> = {
  'Programming Languages': Code2,
  'Web Development': Globe,
  'AI and Machine Learning': BrainCircuit,
  Databases: Database,
  'Frameworks and Tools': Wrench,
}

const ACCENT_STYLES = {
  cyan: {
    pill: 'border-cyan-400/35 bg-cyan-500/10 text-cyan-100 hover:border-cyan-300 hover:bg-cyan-500/20 hover:shadow-[0_0_24px_rgba(0,229,255,0.28)]',
    activePill: 'border-cyan-300 bg-cyan-400/22 text-white shadow-[0_0_26px_rgba(0,229,255,0.38)]',
    dot: 'bg-cyan-400 shadow-[0_0_8px_#00e5ff]',
    badge: 'text-cyan-300',
  },
  purple: {
    pill: 'border-purple-400/35 bg-purple-500/10 text-purple-100 hover:border-purple-300 hover:bg-purple-500/20 hover:shadow-[0_0_24px_rgba(168,85,247,0.28)]',
    activePill: 'border-purple-300 bg-purple-400/22 text-white shadow-[0_0_26px_rgba(168,85,247,0.38)]',
    dot: 'bg-purple-400 shadow-[0_0_8px_#a855f7]',
    badge: 'text-purple-300',
  },
  mint: {
    pill: 'border-emerald-400/35 bg-emerald-500/10 text-emerald-100 hover:border-emerald-300 hover:bg-emerald-500/20 hover:shadow-[0_0_24px_rgba(0,245,160,0.28)]',
    activePill: 'border-emerald-300 bg-emerald-400/22 text-white shadow-[0_0_26px_rgba(0,245,160,0.38)]',
    dot: 'bg-emerald-400 shadow-[0_0_8px_#00f5a0]',
    badge: 'text-emerald-300',
  },
} as const

export function SkillsSection() {
  const [selectedSkill, setSelectedSkill] = useState<SkillItem>(SKILL_CATEGORIES[2].skills[0])

  return (
    <section id="skills" className="relative px-4 py-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6 }}
          className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end"
        >
          <div className="max-w-2xl">
            <p className="font-mono-tech text-xs font-medium tracking-[0.22em] text-cyan-300">
              02 // VERIFIED TECHNOLOGY MATRIX
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-[0.06em] text-white sm:text-4xl">
              TECHNICAL SKILLS
            </h2>
            <div className="mt-4 h-px w-24 bg-gradient-to-r from-cyan-400 via-teal-300 to-purple-500" />
            <p className="mt-4 text-sm leading-relaxed text-slate-400 sm:text-base">
              Verified technologies used across my public GitHub repositories and profile documentation. Hover or select any skill node to inspect where it powers my work.
            </p>
          </div>

          {/* Active Skill Readout + Interactive 3D Stealth Drone Squad */}
          <div className="glass-panel flex w-full items-center gap-4 overflow-hidden rounded-2xl p-4 sm:p-5 lg:max-w-lg">
            <CyberRobot3D
              variant="drone-fleet"
              className="hidden h-36 w-36 shrink-0 sm:block"
              ariaLabel="Recon-S3 stealth quad-turbine drone squad — click to engage"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono-tech text-[10px] tracking-[0.18em] text-slate-400">
                  {selectedSkill.category.toUpperCase()}
                </span>
                <span
                  className={`h-2 w-2 rounded-full ${ACCENT_STYLES[selectedSkill.accent].dot}`}
                />
              </div>
              <h3 className="mt-1.5 font-heading text-lg font-bold text-white">
                {selectedSkill.name}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                {selectedSkill.summary}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Skill Category Matrix */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-6">
          {SKILL_CATEGORIES.map((category, idx) => {
            const Icon = CATEGORY_ICONS[category.id]
            const styles = ACCENT_STYLES[category.accent]
            const spanClass =
              category.id === 'AI and Machine Learning'
                ? 'md:col-span-2 lg:col-span-6'
                : 'lg:col-span-3'

            return (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, delay: idx * 0.06 }}
                className={`glass-panel glass-card-hover rounded-3xl p-6 ${spanClass}`}
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5">
                      <Icon className={`h-5 w-5 ${styles.badge}`} />
                    </span>
                    <div>
                      <p className={`font-mono-tech text-[10px] tracking-[0.18em] ${styles.badge}`}>
                        NODE {category.code}
                      </p>
                      <h3 className="font-heading text-base font-bold text-white">
                        {category.label}
                      </h3>
                    </div>
                  </div>
                </div>

                {/* Interconnected floating skill nodes */}
                <div className="mt-5 flex flex-wrap gap-3">
                  {category.skills.map((skill) => {
                    const active = selectedSkill.name === skill.name
                    return (
                      <motion.button
                        key={skill.name}
                        type="button"
                        whileHover={{ y: -3, scale: 1.04 }}
                        whileTap={{ scale: 0.98 }}
                        onMouseEnter={() => setSelectedSkill(skill)}
                        onFocus={() => setSelectedSkill(skill)}
                        onClick={() => setSelectedSkill(skill)}
                        className={`inline-flex items-center gap-2.5 rounded-2xl border px-4 py-2.5 font-mono-tech text-xs font-medium tracking-[0.06em] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 ${
                          active ? styles.activePill : styles.pill
                        }`}
                      >
                        <span className={`h-2 w-2 rounded-full ${styles.dot}`} />
                        <span>{skill.name}</span>
                      </motion.button>
                    )
                  })}
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
