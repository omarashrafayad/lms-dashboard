"use client"

import * as React from "react"
import { UserCheck, BookOpen, Radio, BarChart3, Compass } from "lucide-react"
import {
  gsap,
  SplitText,
  useGSAP,
  registerGsapPlugins,
  EASE,
} from "../motion/gsapConfig"
import type {
  LandingConfig,
  LandingWorkflowStep,
} from "../types/landing.types"
import { getLandingIcon } from "../utils/landingHelpers"

const STEP_ACCENTS = [
  "bg-[#FFB543]/20 text-[#D97706] border-[#FFB543]/45",
  "bg-[#243B53] text-[#FFB543] border-[#243B53]",
  "bg-[#FFB543]/20 text-[#D97706] border-[#FFB543]/45",
  "bg-[#CCFBF1] text-[#0D9488] border-[#0D9488]/30",
]

const DEFAULT_STEPS = [
  {
    id: "st1",
    step: "01",
    title: "Sign In & Auto-Route by Role",
    description:
      "Students, instructors, parents, and admins sign in once and are automatically routed to their tailored portal workspace.",
    icon: UserCheck,
    accent: STEP_ACCENTS[0],
  },
  {
    id: "st2",
    step: "02",
    title: "Access Structured Curricula",
    description:
      "Browse subjects, chapters, HD video lessons, and PDFs tailored to your academic stage, education system, and grade.",
    icon: BookOpen,
    accent: STEP_ACCENTS[1],
  },
  {
    id: "st3",
    step: "03",
    title: "Join Live Classes & Exams",
    description:
      "Enter LiveKit classrooms with one click, complete timed quizzes and exams, and receive immediate automated feedback.",
    icon: Radio,
    accent: STEP_ACCENTS[2],
  },
  {
    id: "st4",
    step: "04",
    title: "Track Growth & Settle Invoices",
    description:
      "Parents and admins monitor monthly trends, subject grade bars, and transparent billing invoices in real time.",
    icon: BarChart3,
    accent: STEP_ACCENTS[3],
  },
]

interface LandingHowItWorksProps {
  config?: LandingConfig | null
  steps?: LandingWorkflowStep[] | null
}

export function LandingHowItWorks({
  config,
  steps,
}: LandingHowItWorksProps = {}) {
  const sectionRef = React.useRef<HTMLElement>(null)
  const headingRef = React.useRef<HTMLHeadingElement>(null)

  const stepsList = React.useMemo(() => {
    const active = (steps ?? [])
      .filter((s) => s.isActive !== false)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))

    if (active.length === 0) return DEFAULT_STEPS

    return active.map((item, idx) => ({
      id: item.id || `step-${idx}`,
      step: item.stepNumber || String(idx + 1).padStart(2, "0"),
      title: item.title,
      description: item.description,
      icon: getLandingIcon(item.icon, Compass),
      accent: STEP_ACCENTS[idx % STEP_ACCENTS.length],
    }))
  }, [steps])

  const badgeText = config?.workflowBadge?.trim() || "Seamless Workflow"
  const titleText =
    config?.workflowTitle?.trim() ||
    "From Sign-In to Mastery in Four Simple Steps"
  const subtitleText =
    config?.workflowSubtitle?.trim() ||
    "Designed so learners focus on studying, teachers focus on teaching, and parents always stay informed."

  useGSAP(
    () => {
      registerGsapPlugins()
      const mm = gsap.matchMedia()

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        let splitHeading: SplitText | null = null
        if (headingRef.current) {
          splitHeading = SplitText.create(headingRef.current, {
            type: "lines",
            mask: "lines",
          })
        }

        gsap.from(splitHeading ? splitHeading.lines : headingRef.current, {
          yPercent: 110,
          opacity: 0,
          duration: 0.85,
          stagger: 0.08,
          ease: EASE.editorial,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 80%",
            once: true,
          },
        })

        const stepsTl = gsap.timeline({
          scrollTrigger: {
            trigger: ".steps-stage",
            start: "top 78%",
            end: "bottom 65%",
            scrub: 0.75,
          },
        })

        stepsTl
          .fromTo(
            ".steps-progress-line",
            { scaleX: 0 },
            { scaleX: 1, ease: "none", duration: 1 },
            0
          )
          .from(
            ".step-node-dot",
            {
              scale: 0.5,
              opacity: 0.3,
              stagger: 0.22,
              duration: 0.25,
              ease: EASE.snap,
            },
            0
          )
          .from(
            ".step-card-item",
            {
              y: 36,
              opacity: 0.25,
              stagger: 0.22,
              duration: 0.35,
              ease: EASE.editorial,
            },
            0
          )

        return () => {
          splitHeading?.revert()
        }
      })

      return () => mm.revert()
    },
    { scope: sectionRef }
  )

  return (
    <section
      ref={sectionRef}
      id="how-it-works"
      className="py-16 sm:py-24 bg-gradient-to-br from-[#FFF8EB] via-[#FFFBF2] to-[#EBF1F6]/80 border-y border-[#FFB543]/25 relative overflow-hidden scroll-mt-20"
    >
      <div className="absolute -right-24 top-10 size-80 rounded-full bg-[#FFB543]/20 blur-3xl pointer-events-none" />
      <div className="absolute -left-24 bottom-10 size-72 rounded-full bg-[#243B53]/10 blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 flex flex-col gap-10 sm:gap-14">
        <div className="flex flex-col gap-3 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#243B53] text-white text-xs font-bold self-start shadow-xs">
            <Compass className="size-3.5 text-[#FFB543]" />
            <span>{badgeText}</span>
          </span>
          <h2
            ref={headingRef}
            className="text-2xl sm:text-4xl font-extrabold text-[#243B53] tracking-tight"
          >
            {titleText}
          </h2>
          <p className="text-sm sm:text-base text-[#486581] leading-relaxed">
            {subtitleText}
          </p>
        </div>

        {/* Steps Stage with Scroll-Scrubbed Connecting Line */}
        <div className="steps-stage flex flex-col gap-6">
          {/* Desktop Timeline Rail */}
          <div className="hidden lg:block relative px-10">
            <div className="h-1 w-full rounded-full bg-[#243B53]/12 overflow-hidden">
              <div className="steps-progress-line h-full w-full origin-left bg-gradient-to-r from-[#FFB543] via-[#243B53] to-[#0D9488]" />
            </div>
            <div
              className="grid absolute inset-x-10 top-1/2 -translate-y-1/2"
              style={{
                gridTemplateColumns: `repeat(${Math.max(1, stepsList.length)}, minmax(0, 1fr))`,
              }}
            >
              {stepsList.map((item) => (
                <div key={item.id} className="flex justify-center">
                  <span className="step-node-dot size-4 rounded-full bg-white border-[3px] border-[#FFB543] shadow-sm" />
                </div>
              ))}
            </div>
          </div>

          {/* Step Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {stepsList.map((item) => {
              const Icon = item.icon
              return (
                <div
                  key={item.id}
                  className="step-card-item h-full p-5 sm:p-6 rounded-2xl sm:rounded-3xl bg-white border border-[#243B53]/12 hover:border-[#FFB543] shadow-sm hover:shadow-xl hover:shadow-[#243B53]/[0.07] transition-shadow flex flex-col justify-between gap-5 sm:gap-6 group"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`size-12 rounded-2xl border flex items-center justify-center ${item.accent} group-hover:scale-105 transition-transform`}
                    >
                      <Icon className="size-5" />
                    </span>
                    <span className="text-3xl font-black text-[#243B53]/15 group-hover:text-[#FFB543] transition-colors">
                      {item.step}
                    </span>
                  </div>

                  <div className="flex flex-col gap-2">
                    <h3 className="text-base font-extrabold text-[#243B53]">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#486581] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
