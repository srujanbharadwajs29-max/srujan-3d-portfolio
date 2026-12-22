import { useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Download, Eye, ExternalLink, FileText, Printer, X } from 'lucide-react'
import { PROFILE, SKILL_CATEGORIES, VERIFIED_PROJECTS } from '../data/portfolioData'
import { downloadResumePdf } from '../utils/generateResumePdf'

function ResumeDocument() {
  return (
    <div
      id="printable-resume"
      className="rounded-2xl bg-white p-7 text-slate-900 shadow-2xl sm:p-10"
    >
      {/* Professional Header */}
      <header className="border-b-2 border-slate-900 pb-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h3 className="font-heading text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              {PROFILE.fullName}
            </h3>
            <p className="mt-1 text-sm font-medium text-cyan-700">
              AI &amp; Computer Science Engineering Student
            </p>
          </div>
          <div className="text-left text-xs text-slate-600 sm:text-right">
            <p className="font-semibold text-slate-800">{PROFILE.college}</p>
            <p>{PROFILE.academicStatus}</p>
            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-0.5 inline-flex items-center gap-1 font-medium text-cyan-700 underline underline-offset-2"
            >
              github.com/{PROFILE.githubUsername}
              <ExternalLink className="h-3 w-3 no-print" />
            </a>
          </div>
        </div>
      </header>

      {/* Career Introduction */}
      <section className="mt-5">
        <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-cyan-800">
          Career Introduction
        </h4>
        <div className="mt-1 mb-2.5 h-px bg-slate-200" />
        <p className="text-xs leading-relaxed text-slate-700 sm:text-[13px]">
          {PROFILE.heroIntro}
        </p>
      </section>

      {/* Education */}
      <section className="mt-5">
        <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-cyan-800">
          Education
        </h4>
        <div className="mt-1 mb-2.5 h-px bg-slate-200" />
        <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
          <p className="text-sm font-bold text-slate-900">{PROFILE.college}</p>
          <p className="text-xs font-semibold text-cyan-700">{PROFILE.academicStatus}</p>
        </div>
        <p className="mt-0.5 text-xs text-slate-700 sm:text-[13px]">
          {PROFILE.degree} — {PROFILE.branch}
        </p>
      </section>

      {/* Technical Skills */}
      <section className="mt-5">
        <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-cyan-800">
          Technical Skills
        </h4>
        <div className="mt-1 mb-2.5 h-px bg-slate-200" />
        <div className="grid gap-1.5 text-xs text-slate-700 sm:text-[13px]">
          {SKILL_CATEGORIES.map((cat) => (
            <p key={cat.id}>
              <span className="font-semibold text-slate-900">{cat.label}:</span>{' '}
              {cat.skills.map((s) => s.name).join(', ')}
            </p>
          ))}
        </div>
      </section>

      {/* Selected Projects */}
      <section className="mt-5">
        <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-cyan-800">
          Selected Projects
        </h4>
        <div className="mt-1 mb-3 h-px bg-slate-200" />
        <div className="grid gap-3">
          {VERIFIED_PROJECTS.map((project) => {
            const href = project.liveDemoUrl || project.repoUrl
            return (
              <div key={project.id} className="text-xs sm:text-[12.5px]">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-bold text-slate-900">{project.title}</span>
                  <span className="text-[11px] font-medium text-slate-500">
                    {project.technologies.join(' • ')}
                  </span>
                </div>
                <p className="mt-0.5 leading-relaxed text-slate-700">
                  {project.description}
                </p>
                {href && (
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-0.5 inline-block text-[11px] font-medium text-cyan-700 underline underline-offset-2"
                  >
                    {href}
                  </a>
                )}
              </div>
            )
          })}
        </div>
      </section>

      {/* GitHub Profile */}
      <section className="mt-5 border-t border-slate-200 pt-4 text-xs text-slate-700">
        <span className="font-semibold text-slate-900">GitHub Profile: </span>
        <a
          href={PROFILE.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-cyan-700 underline underline-offset-2"
        >
          {PROFILE.githubUrl}
        </a>
      </section>
    </div>
  )
}

export function ResumeSection() {
  const [modalOpen, setModalOpen] = useState(false)
  const [downloading, setDownloading] = useState(false)

  const handleDownload = () => {
    setDownloading(true)
    try {
      downloadResumePdf()
    } finally {
      window.setTimeout(() => setDownloading(false), 600)
    }
  }

  const handlePrint = () => {
    window.print()
  }

  return (
    <section id="resume" className="relative px-4 py-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6 }}
          className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end"
        >
          <div className="max-w-2xl">
            <p className="font-mono-tech text-xs font-medium tracking-[0.22em] text-cyan-300">
              05 // VERIFIED CURRICULUM VITAE
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-[0.06em] text-white sm:text-4xl">
              RESUME
            </h2>
            <div className="mt-4 h-px w-24 bg-gradient-to-r from-cyan-400 via-teal-300 to-purple-500" />
            <p className="mt-4 text-sm leading-relaxed text-slate-400 sm:text-base">
              Built strictly from my verified education, technical skills, and public GitHub repositories. Preview it here, print it cleanly, or download the formatted PDF copy.
            </p>
          </div>

          {/* Working Resume Actions */}
          <div className="flex flex-wrap gap-3 no-print">
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-white/18 bg-white/5 px-5 py-3 font-mono-tech text-xs font-semibold tracking-[0.14em] text-white backdrop-blur-md transition hover:border-cyan-400/50 hover:bg-cyan-400/12 hover:text-cyan-200"
            >
              <Eye className="h-4 w-4 text-cyan-300" />
              <span>VIEW RESUME</span>
            </button>

            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-400 to-teal-300 px-6 py-3 font-mono-tech text-xs font-bold tracking-[0.14em] text-[#04101a] shadow-[0_0_24px_rgba(0,229,255,0.35)] transition hover:scale-[1.03]"
            >
              <Download className="h-4 w-4" />
              <span>{downloading ? 'GENERATING PDF...' : 'DOWNLOAD RESUME'}</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 rounded-full border border-purple-400/40 bg-purple-500/12 px-5 py-3 font-mono-tech text-xs font-semibold tracking-[0.14em] text-purple-100 backdrop-blur-md transition hover:border-purple-300 hover:bg-purple-500/22"
            >
              <Printer className="h-4 w-4 text-purple-300" />
              <span>PRINT RESUME</span>
            </button>
          </div>
        </motion.div>

        {/* Styled Resume Card Container */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.6 }}
          className="glass-panel rounded-3xl p-4 sm:p-6"
        >
          <div className="mb-4 flex items-center justify-between px-2 no-print">
            <div className="flex items-center gap-2 font-mono-tech text-[11px] tracking-[0.14em] text-cyan-200">
              <FileText className="h-4 w-4 text-cyan-300" />
              <span>Srujan_Bharadwaj_S_Resume.pdf</span>
            </div>
            <span className="rounded-full border border-emerald-400/35 bg-emerald-500/10 px-3 py-0.5 font-mono-tech text-[10px] tracking-[0.14em] text-emerald-300">
              VERIFIED DATA ONLY
            </span>
          </div>

          <div className="mx-auto max-w-4xl">
            <ResumeDocument />
          </div>
        </motion.div>
      </div>

      {/* Fullscreen Resume Viewer Modal rendered via Portal to avoid transformed ancestor clipping */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {modalOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                role="dialog"
                aria-modal="true"
                aria-label="Resume Preview"
                className="fixed inset-0 z-[100] flex items-center justify-center bg-[#02050d]/92 p-4 backdrop-blur-md no-print"
                onClick={() => setModalOpen(false)}
              >
                <motion.div
                  initial={{ scale: 0.95, opacity: 0, y: 16 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={{ scale: 0.96, opacity: 0, y: 12 }}
                  transition={{ duration: 0.25 }}
                  onClick={(e) => e.stopPropagation()}
                  className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#080f1f] shadow-2xl"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
                    <div className="flex items-center gap-2 font-mono-tech text-xs tracking-[0.14em] text-cyan-200">
                      <FileText className="h-4 w-4" />
                      <span>RESUME PREVIEW</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleDownload}
                        className="inline-flex items-center gap-1.5 rounded-full bg-cyan-400 px-4 py-1.5 font-mono-tech text-[11px] font-bold text-[#04101a] hover:bg-cyan-300"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>PDF</span>
                      </button>
                      <button
                        type="button"
                        onClick={handlePrint}
                        className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 font-mono-tech text-[11px] text-white hover:bg-white/10"
                      >
                        <Printer className="h-3.5 w-3.5" />
                        <span>PRINT</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setModalOpen(false)}
                        aria-label="Close resume preview"
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-slate-300 hover:border-cyan-400/50 hover:text-white"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="overflow-y-auto p-5 sm:p-7">
                    <ResumeDocument />
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  )
}
