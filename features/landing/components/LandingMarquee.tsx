"use client"

import * as React from "react"
import {
  Video,
  GraduationCap,
  ShieldCheck,
  CreditCard,
  BarChart3,
  BookOpen,
  FileCheck,
  Users,
  Award,
  Bell,
  Sparkles,
} from "lucide-react"
import {
  gsap,
  useGSAP,
  registerGsapPlugins,
} from "../motion/gsapConfig"
import type { LandingTickerItem } from "../types/landing.types"
import { getLandingIcon } from "../utils/landingHelpers"

const ACCENT_CYCLE = [
  "text-[#F59E0B] bg-[#FFF4DE]",
  "text-[#0D9488] bg-[#CCFBF1]/70",
  "text-[#243B53] bg-[#EBF1F6]",
]

const DEFAULT_ECOSYSTEM_ITEMS = [
  {
    label: "LiveKit HD Classrooms",
    category: "Live Video",
    icon: Video,
    accent: ACCENT_CYCLE[0],
  },
  {
    label: "Multi-Child Parent Portal",
    category: "Family",
    icon: Users,
    accent: ACCENT_CYCLE[1],
  },
  {
    label: "Auto-Graded Smart Exams",
    category: "Assessment",
    icon: FileCheck,
    accent: ACCENT_CYCLE[2],
  },
  {
    label: "Structured Curriculum Tree",
    category: "Content",
    icon: BookOpen,
    accent: ACCENT_CYCLE[0],
  },
  {
    label: "Granular RBAC Security",
    category: "Governance",
    icon: ShieldCheck,
    accent: ACCENT_CYCLE[2],
  },
  {
    label: "Online Invoices & Coupons",
    category: "Billing",
    icon: CreditCard,
    accent: ACCENT_CYCLE[1],
  },
  {
    label: "Real-Time Grade Analytics",
    category: "Insights",
    icon: BarChart3,
    accent: ACCENT_CYCLE[0],
  },
  {
    label: "1-on-1 Instructor Booking",
    category: "Tutoring",
    icon: Award,
    accent: ACCENT_CYCLE[2],
  },
  {
    label: "IGCSE & National Tracks",
    category: "Systems",
    icon: GraduationCap,
    accent: ACCENT_CYCLE[1],
  },
  {
    label: "Instant Smart Alerts",
    category: "Updates",
    icon: Bell,
    accent: ACCENT_CYCLE[0],
  },
]

interface LandingMarqueeProps {
  heading?: string | null
  items?: LandingTickerItem[] | null
}

export function LandingMarquee({
  heading,
  items,
}: LandingMarqueeProps = {}) {
  const sectionRef = React.useRef<HTMLElement>(null)
  const trackRef = React.useRef<HTMLDivElement>(null)
  const loopTweenRef = React.useRef<gsap.core.Tween | null>(null)

  const tickerHeading =
    heading?.trim() || "Built For Complete Academic Ecosystems"

  const marqueeItems = React.useMemo(() => {
    const active = (items ?? [])
      .filter((i) => i.isActive !== false)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))

    if (active.length === 0) return DEFAULT_ECOSYSTEM_ITEMS

    return active.map((item, idx) => ({
      label: item.title,
      category: item.subtitle,
      icon: getLandingIcon(item.icon, Sparkles),
      accent: ACCENT_CYCLE[idx % ACCENT_CYCLE.length],
    }))
  }, [items])

  useGSAP(
    () => {
      registerGsapPlugins()
      const mm = gsap.matchMedia()

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const track = trackRef.current
        if (!track) return

        loopTweenRef.current = gsap.fromTo(
          track,
          { xPercent: 0 },
          {
            xPercent: -50,
            duration: Math.max(24, marqueeItems.length * 4),
            ease: "none",
            repeat: -1,
          }
        )
      })

      return () => mm.revert()
    },
    { scope: sectionRef, dependencies: [marqueeItems.length] }
  )

  const handleMouseEnter = () => {
    if (loopTweenRef.current) {
      gsap.to(loopTweenRef.current, {
        timeScale: 0.2,
        duration: 0.5,
        ease: "power2.out",
      })
    }
  }

  const handleMouseLeave = () => {
    if (loopTweenRef.current) {
      gsap.to(loopTweenRef.current, {
        timeScale: 1,
        duration: 0.6,
        ease: "power2.out",
      })
    }
  }

  const renderGroup = (prefix: string) => (
    <div className="flex items-center gap-4 pr-4 shrink-0">
      {marqueeItems.map((item, idx) => {
        const Icon = item.icon
        return (
          <div
            key={`${prefix}-${idx}-${item.label}`}
            className="group inline-flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-[#FAFBFD] hover:bg-white border border-[#243B53]/10 hover:border-[#FFB543]/70 shadow-2xs hover:shadow-md hover:shadow-[#243B53]/[0.05] transition-all duration-300 whitespace-nowrap"
          >
            <span
              className={`size-8 rounded-xl flex items-center justify-center shrink-0 ${item.accent}`}
            >
              <Icon className="size-4" />
            </span>
            <div className="flex flex-col leading-tight">
              <span className="text-xs font-extrabold text-[#243B53]">
                {item.label}
              </span>
              <span className="text-[10px] font-semibold text-[#627D98]">
                {item.category}
              </span>
            </div>
          </div>
        )
      })}
    </div>
  )

  return (
    <section
      ref={sectionRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="py-8 sm:py-10 bg-white border-y border-[#243B53]/10 overflow-hidden select-none"
    >
      {/* Structured Editorial Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 mb-5 sm:mb-6 flex items-center justify-center gap-3 sm:gap-4">
        <span className="h-px w-8 sm:w-24 bg-gradient-to-r from-transparent to-[#FFB543]/60 shrink-0" />
        <span className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.16em] sm:tracking-[0.2em] text-[#243B53]/70 text-center">
          {tickerHeading}
        </span>
        <span className="h-px w-8 sm:w-24 bg-gradient-to-l from-transparent to-[#FFB543]/60 shrink-0" />
      </div>

      {/* Single Clean Seamless Row with Edge Fades */}
      <div className="relative w-full">
        <div className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-28 md:w-36 bg-gradient-to-r from-white via-white/90 to-transparent z-10" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-28 md:w-36 bg-gradient-to-l from-white via-white/90 to-transparent z-10" />

        <div
          ref={trackRef}
          className="flex items-center w-max will-change-transform"
        >
          {renderGroup("g1")}
          {renderGroup("g2")}
        </div>
      </div>
    </section>
  )
}
