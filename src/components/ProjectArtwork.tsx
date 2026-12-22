import { useState } from 'react'
import {
  Activity,
  Bot,
  Car,
  Cloud,
  Droplets,
  Flame,
  GraduationCap,
  Home,
  Landmark,
  Leaf,
  Recycle,
  Users,
} from 'lucide-react'
import type { ProjectArtworkKey } from '../data/portfolioData'

interface ProjectArtworkProps {
  artwork: ProjectArtworkKey
  title: string
  previewImageUrl?: string
}

const ARTWORK_META: Record<
  ProjectArtworkKey,
  { icon: typeof Car; gradient: string; accent: string; code: string; gridColor: string }
> = {
  parking: {
    icon: Car,
    gradient: 'from-[#062038] via-[#071429] to-[#110a24]',
    accent: 'text-cyan-300',
    code: 'URBAN_AI // FORECAST',
    gridColor: 'rgba(0,229,255,0.14)',
  },
  atm: {
    icon: Landmark,
    gradient: 'from-[#081a30] via-[#061124] to-[#0f172a]',
    accent: 'text-sky-300',
    code: 'FINTECH // JAVA_SWING',
    gridColor: 'rgba(56,189,248,0.14)',
  },
  student: {
    icon: GraduationCap,
    gradient: 'from-[#161036] via-[#091229] to-[#061c2e]',
    accent: 'text-purple-300',
    code: 'ACADEMIC // RBAC_DB',
    gridColor: 'rgba(168,85,247,0.14)',
  },
  mentor: {
    icon: Users,
    gradient: 'from-[#07242b] via-[#071426] to-[#160f30]',
    accent: 'text-teal-300',
    code: 'CAMPUS // CONNECT',
    gridColor: 'rgba(45,212,191,0.14)',
  },
  fire: {
    icon: Flame,
    gradient: 'from-[#2a1215] via-[#120d22] to-[#081224]',
    accent: 'text-orange-300',
    code: 'VISION // DETECTION',
    gridColor: 'rgba(251,146,60,0.16)',
  },
  leaf: {
    icon: Leaf,
    gradient: 'from-[#06281e] via-[#071625] to-[#0e122b]',
    accent: 'text-emerald-300',
    code: 'CNN // BOTANY_VISION',
    gridColor: 'rgba(0,245,160,0.14)',
  },
  skin: {
    icon: Activity,
    gradient: 'from-[#082433] via-[#0b132b] to-[#1c0e32]',
    accent: 'text-cyan-300',
    code: 'MED_AI // GRAD_CAM',
    gridColor: 'rgba(0,229,255,0.16)',
  },
  house: {
    icon: Home,
    gradient: 'from-[#131836] via-[#081629] to-[#07242e]',
    accent: 'text-indigo-300',
    code: 'ARCH_AI // INSPECT',
    gridColor: 'rgba(129,140,248,0.14)',
  },
  ewaste: {
    icon: Recycle,
    gradient: 'from-[#052924] via-[#071525] to-[#12112a]',
    accent: 'text-emerald-300',
    code: 'SUSTAIN // EXCHANGE',
    gridColor: 'rgba(16,185,129,0.14)',
  },
  hydro: {
    icon: Droplets,
    gradient: 'from-[#06263b] via-[#061428] to-[#0d102a]',
    accent: 'text-cyan-300',
    code: 'IOT // MQTT_LIVE',
    gridColor: 'rgba(0,229,255,0.18)',
  },
  krishi: {
    icon: Bot,
    gradient: 'from-[#0f241f] via-[#091529] to-[#1a1033]',
    accent: 'text-emerald-300',
    code: 'NLP // BILINGUAL_DS',
    gridColor: 'rgba(52,211,153,0.15)',
  },
  cloud: {
    icon: Cloud,
    gradient: 'from-[#0b2038] via-[#0a132a] to-[#170e2e]',
    accent: 'text-sky-300',
    code: 'CLOUD // NGINX_WEB',
    gridColor: 'rgba(56,189,248,0.15)',
  },
}

export function ProjectArtwork({ artwork, title, previewImageUrl }: ProjectArtworkProps) {
  const [imgFailed, setImgFailed] = useState(false)
  const meta = ARTWORK_META[artwork]
  const Icon = meta.icon

  if (previewImageUrl && !imgFailed) {
    const isLightChart = artwork === 'krishi'
    return (
      <div className="relative h-44 w-full overflow-hidden rounded-2xl border border-white/10 bg-[#050b18]">
        <img
          src={previewImageUrl}
          alt={`${title} repository preview`}
          onError={() => setImgFailed(true)}
          loading="lazy"
          className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ${
            isLightChart ? 'opacity-85 contrast-110 brightness-90 saturate-90' : ''
          }`}
        />
        <div
          className={`pointer-events-none absolute inset-0 ${
            isLightChart
              ? 'bg-gradient-to-t from-[#050b18]/90 via-[#071529]/30 to-[#071529]/45 mix-blend-multiply'
              : 'bg-gradient-to-t from-[#050b18]/85 via-transparent to-[#050b18]/20'
          }`}
        />
        <span className="absolute right-2.5 top-2.5 rounded-full border border-cyan-400/40 bg-[#050b18]/88 px-2.5 py-0.5 font-mono-tech text-[9px] tracking-[0.16em] text-cyan-200 backdrop-blur-md">
          {meta.code}
        </span>
      </div>
    )
  }

  return (
    <div
      className={`relative flex h-44 w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br ${meta.gradient}`}
    >
      {/* Blueprint grid */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          backgroundImage: `linear-gradient(to right, ${meta.gridColor} 1px, transparent 1px), linear-gradient(to bottom, ${meta.gridColor} 1px, transparent 1px)`,
          backgroundSize: '26px 26px',
        }}
      />

      {/* Decorative orbital rings */}
      <div
        aria-hidden="true"
        className="absolute h-32 w-32 rounded-full border border-white/10 transition-transform duration-700 group-hover:scale-125 group-hover:rotate-45"
      />
      <div
        aria-hidden="true"
        className="absolute h-20 w-20 rounded-full border border-cyan-400/25 border-dashed transition-transform duration-700 group-hover:-rotate-90"
      />

      {/* Center glowing schematic icon */}
      <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-[#050b18]/75 shadow-[0_0_28px_rgba(0,229,255,0.22)] backdrop-blur-md transition-transform duration-500 group-hover:scale-110">
        <Icon className={`h-7 w-7 ${meta.accent}`} />
      </div>

      {/* Corner HUD Label */}
      <span className="absolute bottom-2.5 left-3 rounded-full border border-white/15 bg-[#050b18]/75 px-2.5 py-0.5 font-mono-tech text-[9px] tracking-[0.16em] text-slate-200 backdrop-blur-md">
        {meta.code}
      </span>
    </div>
  )
}
