import { useCallback, useEffect, useRef, useState } from 'react'
import { VaultIntro } from './components/VaultIntro'
import { RobotSmokeReveal } from './components/RobotSmokeReveal'
import { vaultAudio } from './utils/vaultAudio'
import { CyberBackground } from './components/CyberBackground'
import { CustomCursor } from './components/CustomCursor'
import { Navbar } from './components/Navbar'
import { HeroSection } from './components/HeroSection'
import { AboutEducationSection, EducationSection } from './components/AboutEducationSection'
import { SkillsSection } from './components/SkillsSection'
import { ProjectsSection } from './components/ProjectsSection'
import { ResumeSection } from './components/ResumeSection'
import { ContactSection } from './components/ContactSection'
import { FloatingRobotCompanion } from './components/FloatingRobotCompanion'

export function App() {
  const [introComplete, setIntroComplete] = useState(false)
  const [introKey, setIntroKey] = useState(0)
  const [smokeActive, setSmokeActive] = useState(false)
  const [smokeKey, setSmokeKey] = useState(0)
  const smokeTargetRef = useRef<{ x: number; y: number } | null>(null)

  const handleIntroComplete = useCallback(() => {
    setIntroComplete(true)
    window.scrollTo({ top: 0, behavior: 'auto' })
    // Immediately trigger VALKYRIE-01 smoke-writing reveal as the vault finishes opening!
    setSmokeKey((k) => k + 1)
    setSmokeActive(true)
  }, [])

  const handleSmokeComplete = useCallback(() => {
    setSmokeActive(false)
    smokeTargetRef.current = null
  }, [])

  const handleSmokeTipUpdate = useCallback((normX: number, normY: number) => {
    smokeTargetRef.current = { x: normX, y: normY }
  }, [])

  const handleReplaySmoke = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    setSmokeKey((k) => k + 1)
    setSmokeActive(true)
  }, [])

  const handleReplayIntro = useCallback(() => {
    // Clicking "REPLAY VAULT" is a user gesture — unlock & enable sound automatically!
    vaultAudio.setMuted(false)
    setSmokeActive(false)
    setIntroComplete(false)
    setIntroKey((k) => k + 1)
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [])

  useEffect(() => {
    document.body.style.overflow = introComplete ? '' : 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [introComplete])

  return (
    <div className="relative min-h-screen bg-[#03060e] text-slate-100">
      <CustomCursor />
      <CyberBackground />

      <div
        className={`relative z-10 transition-opacity duration-700 ${
          introComplete ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <Navbar onReplayIntro={handleReplayIntro} />
        <main>
          <HeroSection
            smokeActive={smokeActive}
            smokeTargetRef={smokeTargetRef}
            onReplaySmoke={handleReplaySmoke}
          />
          <AboutEducationSection />
          <SkillsSection />
          <ProjectsSection />
          <EducationSection />
          <ResumeSection />
          <ContactSection onReplayIntro={handleReplayIntro} />
        </main>
      </div>

      {/* Valkyrie-01 Cinematic Smoke-Writing Name Reveal right after Vault opens */}
      {introComplete && smokeActive && (
        <RobotSmokeReveal
          key={smokeKey}
          active={smokeActive}
          onComplete={handleSmokeComplete}
          onTipUpdate={handleSmokeTipUpdate}
        />
      )}

      {/* Persistent floating 3D mouse-tracking Aegis-M1 recon drone guide */}
      {introComplete && (
        <FloatingRobotCompanion onReplayIntro={handleReplayIntro} />
      )}

      {/* Massive Mechanical 3D Vault Door Opening Intro */}
      {!introComplete && (
        <VaultIntro key={introKey} onComplete={handleIntroComplete} />
      )}
    </div>
  )
}

export default App
