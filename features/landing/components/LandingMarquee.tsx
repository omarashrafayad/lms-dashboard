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
} from "lucide-react"
import {
  gsap,
  useGSAP,
  registerGsapPlugins,
} from "../motion/gsapConfig"

const ECOSYSTEM_ITEMS = [
  {
    label: "LiveKit HD Classrooms",
    category: "Live Video",
    icon: Video,
    accent: "text-[#F59E0B] bg-[#FFF4DE]",
  },
  {
    label: "Multi-Child Parent Portal",
    category: "Family",
    icon: Users,
    accent: "text-[#0D9488] bg-[#CCFBF1]/70",
  },
  {
    label: "Auto-Graded Smart Exams",
    category: "Assessment",
    icon: FileCheck,
    accent: "text-[#243B53] bg-[#EBF1F6]",
  },
  {
    label: "Structured Curriculum Tree",
    category: "Content",
    icon: BookOpen,
    accent: "text-[#F59E0B] bg-[#FFF4DE]",
  },
  {
    label: "Granular RBAC Security",
    category: "Governance",
    icon: ShieldCheck,
    accent: "text-[#243B53] bg-[#EBF1F6]",
  },
  {
    label: "Online Invoices & Coupons",
    category: "Billing",
    icon: CreditCard,
    accent: "text-[#0D9488] bg-[#CCFBF1]/70",
  },
  {
    label: "Real-Time Grade Analytics",
    category: "Insights",
    icon: BarChart3,
    accent: "text-[#F59E0B] bg-[#FFF4DE]",
  },
  {
    label: "1-on-1 Instructor Booking",
    category: "Tutoring",
    icon: Award,
    accent: "text-[#243B53] bg-[#EBF1F6]",
  },
  {
    label: "IGCSE & National Tracks",
    category: "Systems",
    icon: GraduationCap,
    accent: "text-[#0D9488] bg-[#CCFBF1]/70",
  },
  {
    label: "Instant Smart Alerts",
    category: "Updates",
    icon: Bell,
    accent: "text-[#F59E0B] bg-[#FFF4DE]",
  },
]

export function LandingMarquee() {
  const sectionRef = React.useRef<HTMLElement>(null)
  const trackRef = React.useRef<HTMLDivElement>(null)
  const loopTweenRef = React.useRef<gsap.core.Tween | null>(null)

  useGSAP(
    () => {
      registerGsapPlugins()
      const mm = gsap.matchMedia()

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const track = trackRef.current
        if (!track) return

        // Seamless infinite linear marquee across two identical half-groups (-50% exact wrap)
        loopTweenRef.current = gsap.fromTo(
          track,
          { xPercent: 0 },
          {
            xPercent: -50,
            duration: 38,
            ease: "none",
            repeat: -1,
          }
        )
      })

      return () => mm.revert()
    },
    { scope: sectionRef }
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
      {ECOSYSTEM_ITEMS.map((item, idx) => {
        const Icon = item.icon
        return (
          <div
            key={`${prefix}-${idx}`}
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
      className="py-10 bg-white border-y border-[#243B53]/10 overflow-hidden select-none"
    >
      {/* Structured Editorial Header */}
      <div className="max-w-7xl mx-auto px-6 mb-6 flex items-center justify-center gap-4">
        <span className="h-px w-12 sm:w-24 bg-gradient-to-r from-transparent to-[#FFB543]/60" />
        <span className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#243B53]/70 text-center">
          Built For Complete Academic Ecosystems
        </span>
        <span className="h-px w-12 sm:w-24 bg-gradient-to-l from-transparent to-[#FFB543]/60" />
      </div>

      {/* Single Clean Seamless Row with Edge Fades */}
      <div className="relative w-full">
        <div className="pointer-events-none absolute inset-y-0 left-0 w-20 sm:w-36 bg-gradient-to-r from-white via-white/90 to-transparent z-10" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-20 sm:w-36 bg-gradient-to-l from-white via-white/90 to-transparent z-10" />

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
