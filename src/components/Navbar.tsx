import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Menu, RotateCcw, X } from 'lucide-react'
import { NAV_ITEMS, PROFILE } from '../data/portfolioData'

interface NavbarProps {
  onReplayIntro: () => void
}

export function Navbar({ onReplayIntro }: NavbarProps) {
  const [activeId, setActiveId] = useState<string>('home')
  const [scrolled, setScrolled] = useState(false)
  const [scrollPct, setScrollPct] = useState(0)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24)
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      setScrollPct(Math.min(1, Math.max(0, window.scrollY / maxScroll)))

      const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
        (el): el is HTMLElement => Boolean(el)
      )
      const marker = window.scrollY + window.innerHeight * 0.32
      let current = 'home'
      for (const sec of sections) {
        if (sec.offsetTop <= marker) current = sec.id
      }
      setActiveId(current)
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const scrollToSection = (id: string) => {
    setMobileOpen(false)
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 no-print ${
        scrolled
          ? 'border-b border-white/10 bg-[#03060e]/84 backdrop-blur-xl shadow-[0_12px_40px_-20px_rgba(0,0,0,0.9)]'
          : 'bg-gradient-to-b from-[#03060e]/82 to-transparent'
      }`}
    >
      {/* Top glowing scroll progress hairline */}
      <div
        aria-hidden="true"
        className="h-[2px] w-full origin-left bg-gradient-to-r from-blue-500 via-cyan-300 to-purple-500 transition-transform duration-100"
        style={{ transform: `scaleX(${scrollPct})` }}
      />

      <nav
        aria-label="Primary navigation"
        className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:h-[70px] sm:px-6 lg:px-8"
      >
        {/* Brand monogram */}
        <button
          type="button"
          onClick={() => scrollToSection('home')}
          className="group flex items-center gap-2.5 rounded-lg text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/45 bg-gradient-to-br from-cyan-500/20 to-blue-600/20 font-display text-xs font-bold tracking-wider text-cyan-200 shadow-[0_0_20px_rgba(0,229,255,0.22)] transition group-hover:border-cyan-300">
            SB
          </span>
          <div className="hidden leading-tight xl:block">
            <span className="block font-display text-xs font-bold tracking-[0.18em] text-white">
              {PROFILE.displayName}
            </span>
            <span className="block font-mono-tech text-[10px] tracking-[0.14em] text-cyan-300/75">
              AI · CSE PORTFOLIO
            </span>
          </div>
        </button>

        {/* Desktop 7-section animated nav pill bar */}
        <ul className="hidden items-center gap-0.5 rounded-full border border-white/10 bg-[#070e1c]/75 p-1 backdrop-blur-md lg:flex">
          {NAV_ITEMS.map((item) => {
            const active = activeId === item.id
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  className={`relative rounded-full px-3.5 py-1.5 font-mono-tech text-[10.5px] font-medium tracking-[0.13em] transition-colors ${
                    active ? 'text-cyan-100' : 'text-slate-300/80 hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="navActivePill"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 -z-10 rounded-full border border-cyan-400/45 bg-gradient-to-r from-cyan-500/25 to-blue-500/25 shadow-[0_0_16px_rgba(0,229,255,0.2)]"
                    />
                  )}
                  {item.label}
                </button>
              </li>
            )
          })}
        </ul>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onReplayIntro}
            title="Replay mechanical vault intro"
            className="hidden items-center gap-1.5 rounded-full border border-white/15 bg-[#070e1c]/75 px-3.5 py-1.5 font-mono-tech text-[10px] font-medium tracking-[0.14em] text-slate-200 transition hover:border-cyan-400/60 hover:text-cyan-200 sm:flex"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>REPLAY VAULT</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-[#070e1c]/80 text-slate-200 transition hover:border-cyan-400/50 hover:text-cyan-200 lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-b border-white/10 bg-[#040914]/96 px-4 pb-5 pt-2 backdrop-blur-xl lg:hidden">
          <ul className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active = activeId === item.id
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => scrollToSection(item.id)}
                    className={`w-full rounded-xl px-4 py-2.5 text-left font-mono-tech text-xs font-medium tracking-[0.16em] transition ${
                      active
                        ? 'border border-cyan-400/40 bg-cyan-500/15 text-cyan-200'
                        : 'text-slate-300 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                </li>
              )
            })}
            <li className="pt-2">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false)
                  onReplayIntro()
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-cyan-400/35 bg-cyan-500/10 px-4 py-2.5 font-mono-tech text-xs tracking-[0.14em] text-cyan-200"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                REPLAY VAULT INTRO
              </button>
            </li>
          </ul>
        </div>
      )}
    </header>
  )
}
