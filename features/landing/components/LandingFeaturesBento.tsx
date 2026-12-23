"use client"

import * as React from "react"
import Link from "next/link"
import {
  Video,
  FileCheck,
  Layers,
  CreditCard,
  ShieldCheck,
  Bell,
  Sparkles,
  ArrowUpRight,
} from "lucide-react"
import {
  gsap,
  SplitText,
  useGSAP,
  registerGsapPlugins,
  EASE,
  BREAKPOINTS,
} from "../motion/gsapConfig"
import type {
  LandingCapability,
  LandingConfig,
} from "../types/landing.types"
import { getLandingIcon, resolveLandingHref } from "../utils/landingHelpers"

const FEATURE_THEMES = [
  {
    cardBg: "from-[#FFF8EB] via-white to-white",
    borderStyle: "border-[#FFB543]/45 hover:border-[#F59E0B]",
    iconBox: "bg-[#FFB543]/20 text-[#D97706] border-[#FFB543]/45",
    badgeStyle: "bg-[#FFF4DE] text-[#B45309] border-[#FFB543]/40",
  },
  {
    cardBg: "from-[#F0F4F8] via-white to-white",
    borderStyle: "border-[#243B53]/18 hover:border-[#243B53]/50",
    iconBox: "bg-[#243B53] text-[#FFB543] border-[#243B53]",
    badgeStyle: "bg-[#EBF1F6] text-[#243B53] border-[#243B53]/15",
  },
  {
    cardBg: "from-[#FFF8EB] via-white to-white",
    borderStyle: "border-[#FFB543]/45 hover:border-[#F59E0B]",
    iconBox: "bg-[#FFB543]/20 text-[#D97706] border-[#FFB543]/45",
    badgeStyle: "bg-[#FFF4DE] text-[#B45309] border-[#FFB543]/40",
  },
  {
    cardBg: "from-[#F0FDFA] via-white to-white",
    borderStyle: "border-[#0D9488]/25 hover:border-[#0D9488]/60",
    iconBox: "bg-[#CCFBF1] text-[#0D9488] border-[#0D9488]/30",
    badgeStyle: "bg-[#CCFBF1]/70 text-[#0F766E] border-[#0D9488]/25",
  },
  {
    cardBg: "from-[#F0F4F8] via-white to-white",
    borderStyle: "border-[#243B53]/18 hover:border-[#243B53]/50",
    iconBox: "bg-[#243B53] text-white border-[#243B53]",
    badgeStyle: "bg-[#EBF1F6] text-[#243B53] border-[#243B53]/15",
  },
  {
    cardBg: "from-[#FFF8EB] via-white to-white",
    borderStyle: "border-[#FFB543]/45 hover:border-[#F59E0B]",
    iconBox: "bg-[#FFB543]/20 text-[#D97706] border-[#FFB543]/45",
    badgeStyle: "bg-[#FFF4DE] text-[#B45309] border-[#FFB543]/40",
  },
]

const DEFAULT_FEATURES = [
  {
    id: "f1",
    index: "01",
    title: "Live Interactive Classrooms",
    description:
      "Powered by LiveKit for crystal-clear HD video, screen sharing, real-time chat, and seamless 1-on-1 or group tutoring rooms directly inside the browser.",
    icon: Video,
    badge: "LiveKit WebRTC",
    metric: "Low-Latency HD",
    linkUrl: null as string | null,
    ...FEATURE_THEMES[0],
  },
  {
    id: "f2",
    index: "02",
    title: "Smart Exams & Auto-Grading",
    description:
      "Create timed exams and quizzes with question banks, instant score breakdowns, class average benchmarks, and personalized teacher feedback.",
    icon: FileCheck,
    badge: "Assessments",
    metric: "Instant Analytics",
    linkUrl: null as string | null,
    ...FEATURE_THEMES[1],
  },
  {
    id: "f3",
    index: "03",
    title: "Structured Curriculum Tree",
    description:
      "Organize education systems, academic stages, grades, subjects, units, chapters, videos, and PDFs in a clean, searchable hierarchy.",
    icon: Layers,
    badge: "Content Engine",
    metric: "Multi-Track Ready",
    linkUrl: null as string | null,
    ...FEATURE_THEMES[2],
  },
  {
    id: "f4",
    index: "04",
    title: "Subscriptions, Invoices & Coupons",
    description:
      "Flexible pricing plans, promo coupons, online invoice settlement for parents, and automated instructor dues & payout tracking.",
    icon: CreditCard,
    badge: "Billing Suite",
    metric: "Full Transparency",
    linkUrl: null as string | null,
    ...FEATURE_THEMES[3],
  },
  {
    id: "f5",
    index: "05",
    title: "Granular RBAC Security",
    description:
      "Fine-grained permissions for staff and admins paired with automatic role routing for students, teachers, and parents.",
    icon: ShieldCheck,
    badge: "Enterprise Auth",
    metric: "Route Guarded",
    linkUrl: null as string | null,
    ...FEATURE_THEMES[4],
  },
  {
    id: "f6",
    index: "06",
    title: "Real-Time Notifications & News",
    description:
      "Keep everyone aligned with instant alerts for upcoming sessions, published grades, announcements, and payment reminders.",
    icon: Bell,
    badge: "Engagement",
    metric: "Zero Missed Alerts",
    linkUrl: null as string | null,
    ...FEATURE_THEMES[5],
  },
]

interface LandingFeaturesBentoProps {
  config?: LandingConfig | null
  capabilities?: LandingCapability[] | null
}

export function LandingFeaturesBento({
  config,
  capabilities,
}: LandingFeaturesBentoProps = {}) {
  const sectionRef = React.useRef<HTMLElement>(null)
  const headingRef = React.useRef<HTMLHeadingElement>(null)
  const pinWrapRef = React.useRef<HTMLDivElement>(null)
  const trackRef = React.useRef<HTMLDivElement>(null)
  const progressBarRef = React.useRef<HTMLDivElement>(null)
  const indexLabelRef = React.useRef<HTMLSpanElement>(null)

  const featuresList = React.useMemo(() => {
    const active = (capabilities ?? [])
      .filter((c) => c.isActive !== false)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))

    if (active.length === 0) return DEFAULT_FEATURES

    return active.map((item, idx) => ({
      id: item.id || `cap-${idx}`,
      index: item.numberLabel || String(idx + 1).padStart(2, "0"),
      title: item.title,
      description: item.description,
      icon: getLandingIcon(item.icon, Sparkles),
      badge: item.categoryBadge,
      metric: item.footerTag,
      linkUrl: item.linkUrl ?? null,
      ...FEATURE_THEMES[idx % FEATURE_THEMES.length],
    }))
  }, [capabilities])

  const badgeText = config?.capabilitiesBadge?.trim() || "Platform Capabilities"
  const titleText =
    config?.capabilitiesTitle?.trim() ||
    "Engineered to Run Your Entire Learning Operation"
  const subtitleText =
    config?.capabilitiesSubtitle?.trim() ||
    "Every module works in harmony—scroll through our six core engines built for modern academies."

  const totalPadded = String(featuresList.length).padStart(2, "0")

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

        return () => {
          splitHeading?.revert()
        }
      })

      mm.add(
        `${BREAKPOINTS.desktop} and (prefers-reduced-motion: no-preference)`,
        () => {
          const track = trackRef.current
          const pinWrap = pinWrapRef.current
          if (!track || !pinWrap) return

          const getScrollDistance = () =>
            Math.max(0, track.scrollWidth - pinWrap.clientWidth)

          const horizontalTween = gsap.to(track, {
            x: () => -getScrollDistance(),
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top top+=68",
              end: () => `+=${getScrollDistance() + 260}`,
              pin: true,
              scrub: 0.85,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                if (progressBarRef.current) {
                  gsap.set(progressBarRef.current, { scaleX: self.progress })
                }
                if (indexLabelRef.current) {
                  const activeNum = Math.min(
                    featuresList.length,
                    Math.max(
                      1,
                      Math.round(self.progress * (featuresList.length - 1)) + 1
                    )
                  )
                  indexLabelRef.current.textContent = `${String(activeNum).padStart(2, "0")} / ${totalPadded}`
                }
              },
            },
          })

          gsap.utils.toArray<HTMLElement>(".h-feature-icon").forEach((iconEl) => {
            gsap.fromTo(
              iconEl,
              { x: -12, rotate: -4 },
              {
                x: 12,
                rotate: 4,
                ease: "none",
                scrollTrigger: {
                  trigger: iconEl,
                  containerAnimation: horizontalTween,
                  start: "left right",
                  end: "right left",
                  scrub: true,
                },
              }
            )
          })
        }
      )

      mm.add(
        `${BREAKPOINTS.mobile} and (prefers-reduced-motion: no-preference)`,
        () => {
          gsap.utils.toArray<HTMLElement>(".h-feature-card").forEach((card) => {
            gsap.from(card, {
              y: 34,
              opacity: 0,
              duration: 0.7,
              ease: EASE.editorial,
              scrollTrigger: {
                trigger: card,
                start: "top 86%",
                once: true,
              },
            })
          })
        }
      )

      return () => mm.revert()
    },
    { scope: sectionRef }
  )

  const handleCardEnter = (e: React.MouseEvent<HTMLDivElement>) => {
    gsap.to(e.currentTarget, {
      y: -6,
      duration: 0.35,
      ease: EASE.editorial,
    })
  }

  const handleCardLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    gsap.to(e.currentTarget, {
      y: 0,
      duration: 0.45,
      ease: EASE.editorial,
    })
  }

  return (
    <section
      ref={sectionRef}
      id="features"
      className="py-16 lg:py-24 bg-white overflow-hidden scroll-mt-16"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col gap-8 sm:gap-10">
        {/* Header + Desktop Horizontal Progress Indicator */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="flex flex-col gap-3 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#243B53] text-white text-xs font-bold self-start">
              <Sparkles className="size-3.5 text-[#FFB543]" />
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

          {/* Scrubbed Progress Counter (Desktop) */}
          <div className="hidden lg:flex flex-col items-end gap-2 min-w-[210px]">
            <div className="flex items-center justify-between w-full text-xs font-extrabold text-[#243B53]">
              <span className="text-[11px] uppercase tracking-wider text-[#627D98]">
                Scroll to Explore
              </span>
              <span ref={indexLabelRef} className="tabular-nums text-[#D97706]">
                01 / {totalPadded}
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-[#EBF1F6] overflow-hidden">
              <div
                ref={progressBarRef}
                className="h-full w-full origin-left scale-x-0 rounded-full bg-gradient-to-r from-[#243B53] via-[#FFB543] to-[#0D9488]"
              />
            </div>
          </div>
        </div>

        {/* Horizontal Track Container (Pinned on Desktop, Responsive Grid on Mobile) */}
        <div ref={pinWrapRef} className="w-full overflow-visible">
          <div
            ref={trackRef}
            className="grid grid-cols-1 md:grid-cols-2 lg:flex lg:flex-nowrap gap-5 lg:gap-6 lg:w-max lg:pr-8 will-change-transform pb-4"
          >
            {featuresList.map((feat) => {
              const Icon = feat.icon
              const cardContent = (
                <>
                  <div className="flex items-center justify-between gap-3">
                    <div
                      className={`h-feature-icon size-13 rounded-2xl border flex items-center justify-center ${feat.iconBox} will-change-transform`}
                    >
                      <Icon className="size-5" />
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-3 py-1 rounded-full border text-[11px] font-bold ${feat.badgeStyle}`}
                      >
                        {feat.badge}
                      </span>
                      <span className="text-xs font-black text-[#243B53]/25 tabular-nums">
                        {feat.index}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2.5">
                    <h3 className="text-xl font-extrabold text-[#243B53] group-hover:text-[#D97706] transition-colors">
                      {feat.title}
                    </h3>
                    <p className="text-sm text-[#486581] leading-relaxed">
                      {feat.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#243B53]/10 flex items-center justify-between text-xs font-bold text-[#243B53]">
                    <span className="text-[#0D9488]">{feat.metric}</span>
                    {feat.linkUrl ? (
                      <Link
                        href={resolveLandingHref(feat.linkUrl, "/login")}
                        aria-label={`Learn more about ${feat.title}`}
                      >
                        <ArrowUpRight className="size-4 text-[#627D98] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#F59E0B]" />
                      </Link>
                    ) : (
                      <ArrowUpRight className="size-4 text-[#627D98] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#F59E0B]" />
                    )}
                  </div>
                </>
              )

              return (
                <div
                  key={feat.id}
                  onMouseEnter={handleCardEnter}
                  onMouseLeave={handleCardLeave}
                  className={`h-feature-card lg:w-[400px] xl:w-[430px] shrink-0 p-5 sm:p-7 lg:p-8 rounded-3xl sm:rounded-[2rem] bg-gradient-to-br ${feat.cardBg} border ${feat.borderStyle} shadow-sm hover:shadow-xl hover:shadow-[#243B53]/[0.07] transition-shadow flex flex-col justify-between gap-5 sm:gap-7 group`}
                >
                  {cardContent}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
