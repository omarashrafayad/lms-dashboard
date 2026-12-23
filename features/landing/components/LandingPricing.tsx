"use client"

import * as React from "react"
import Link from "next/link"
import { CheckCircle2, ArrowRight, Sparkles } from "lucide-react"
import {
  gsap,
  ScrollTrigger,
  SplitText,
  useGSAP,
  registerGsapPlugins,
  EASE,
} from "../motion/gsapConfig"
import { MagneticWrap } from "../motion/MagneticWrap"
import type {
  LandingConfig,
  LandingPricingPlan,
} from "../types/landing.types"

interface NormalizedPlan {
  id: string
  name: string
  tagline: string
  gradeLabel?: string
  monthlyPrice: number
  yearlyPrice: number
  isAnnualTotal: boolean
  featured: boolean
  badge?: string
  features: string[]
}

const DEFAULT_PLANS: NormalizedPlan[] = [
  {
    id: "starter",
    name: "Student Starter",
    tagline: "Perfect for individual learners mastering core subjects.",
    monthlyPrice: 450,
    yearlyPrice: 360,
    isAnnualTotal: false,
    featured: false,
    features: [
      "Full access to grade curriculum & videos",
      "Downloadable PDF books & chapter notes",
      "Unlimited chapter quizzes & timed exams",
      "Performance dashboard & certificates",
    ],
  },
  {
    id: "family",
    name: "Family & Live Bundle",
    tagline: "Complete multi-child oversight plus live tutoring sessions.",
    monthlyPrice: 950,
    yearlyPrice: 760,
    isAnnualTotal: false,
    featured: true,
    badge: "Most Popular",
    features: [
      "Everything in Student Starter",
      "Up to 3 linked children in Parent Portal",
      "Weekly LiveKit HD interactive sessions",
      "Teacher remarks, grade bars & online billing",
      "Priority sibling discounts & promo coupons",
    ],
  },
  {
    id: "academy",
    name: "Academy Enterprise",
    tagline: "For schools & centers scaling instructors and staff roles.",
    monthlyPrice: 2400,
    yearlyPrice: 1920,
    isAnnualTotal: false,
    featured: false,
    features: [
      "Unlimited students, instructors & guardians",
      "Full Admin Workspace & granular RBAC",
      "Custom reference data, stages & curricula",
      "Instructor dues, payouts & revenue reports",
      "Dedicated onboarding & live technical support",
    ],
  },
]

interface LandingPricingProps {
  config?: LandingConfig | null
  plans?: LandingPricingPlan[] | null
}

export function LandingPricing({ config, plans }: LandingPricingProps = {}) {
  const sectionRef = React.useRef<HTMLElement>(null)
  const headingRef = React.useRef<HTMLHeadingElement>(null)
  const priceRefs = React.useRef<(HTMLSpanElement | null)[]>([])
  const [billing, setBilling] = React.useState<"monthly" | "yearly">("yearly")

  const plansList = React.useMemo<NormalizedPlan[]>(() => {
    const active = (plans ?? [])
      .filter((p) => p.isActive !== false)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))

    if (active.length === 0) return DEFAULT_PLANS

    return active.map((plan) => {
      const apiFeatures = (plan.features ?? [])
        .filter((f) => f.isIncluded !== false && Boolean(f.label?.trim()))
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
        .map((f) => f.label.trim())

      const fallbackFeatures: string[] = []
      if (plan.gradeLabel?.trim()) fallbackFeatures.push(plan.gradeLabel.trim())
      if (typeof plan.liveSessionsPerMonth === "number" && plan.liveSessionsPerMonth > 0) {
        fallbackFeatures.push(
          `${plan.liveSessionsPerMonth} Group Live Sessions / mo`
        )
      }
      if (plan.examAccess?.trim()) {
        fallbackFeatures.push(`Exam Access: ${plan.examAccess.trim()}`)
      }
      if (plan.supportLevel?.trim()) {
        fallbackFeatures.push(`${plan.supportLevel.trim()} Support`)
      }

      const badge = plan.badgeLabel?.trim() || undefined
      const featured = Boolean(
        badge && badge.toLowerCase().includes("popular")
      )

      return {
        id: plan.id,
        name: plan.name,
        tagline:
          plan.tagline?.trim() ||
          plan.gradeLabel?.trim() ||
          "Complete academic plan with live sessions and exams.",
        gradeLabel: plan.gradeLabel?.trim() || undefined,
        monthlyPrice: plan.monthlyPrice,
        yearlyPrice: plan.annualPrice,
        isAnnualTotal: plan.annualPrice > plan.monthlyPrice,
        featured,
        badge,
        features: apiFeatures.length > 0 ? apiFeatures : fallbackFeatures,
      }
    })
  }, [plans])

  const prevPricesRef = React.useRef<number[]>(
    plansList.map((p) => p.yearlyPrice)
  )

  const badgeText = config?.plansBadge?.trim() || "Flexible Subscriptions"
  const titleText =
    config?.plansTitle?.trim() ||
    "Simple Plans Built for Students, Families & Academies"
  const subtitleText =
    config?.plansSubtitle?.trim() ||
    "Transparent pricing with built-in coupon codes and online invoice management."
  const discountLabel = config?.plansYearlyDiscountLabel?.trim() || "-20%"

  // Scroll-triggered entrance choreography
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

        ScrollTrigger.create({
          trigger: sectionRef.current,
          start: "top 88%",
          once: true,
          onEnter: () => {
            const tl = gsap.timeline({ defaults: { ease: EASE.editorial } })

            tl.fromTo(
              splitHeading ? splitHeading.lines : headingRef.current,
              { yPercent: 105, opacity: 0 },
              { yPercent: 0, opacity: 1, duration: 0.85, stagger: 0.08 }
            )
              .fromTo(
                ".pricing-toggle-pill",
                { x: 24, opacity: 0 },
                { x: 0, opacity: 1, duration: 0.55, clearProps: "transform" },
                "-=0.45"
              )
              .fromTo(
                ".pricing-card-item",
                {
                  clipPath: "inset(10% 0% 0% 0% round 32px)",
                  y: 30,
                  opacity: 0,
                },
                {
                  clipPath: "inset(0% 0% 0% 0% round 32px)",
                  y: 0,
                  opacity: 1,
                  duration: 0.78,
                  stagger: 0.09,
                  ease: EASE.curtain,
                  clearProps: "clipPath,transform",
                },
                "-=0.35"
              )
          },
        })

        return () => {
          splitHeading?.revert()
        }
      })

      return () => mm.revert()
    },
    { scope: sectionRef }
  )

  // GSAP Smooth Numeric Price Morphing on Billing Toggle
  useGSAP(
    () => {
      plansList.forEach((plan, idx) => {
        const el = priceRefs.current[idx]
        if (!el) return
        const target =
          billing === "yearly" ? plan.yearlyPrice : plan.monthlyPrice
        const startVal = prevPricesRef.current[idx] ?? target
        if (startVal === target) return

        const proxy = { val: startVal }
        gsap.to(proxy, {
          val: target,
          duration: 0.55,
          ease: "power2.out",
          onUpdate: () => {
            el.textContent = Math.round(proxy.val).toLocaleString("en-US")
          },
        })
        prevPricesRef.current[idx] = target
      })
    },
    { dependencies: [billing, plansList] }
  )

  return (
    <section
      ref={sectionRef}
      id="pricing"
      className="py-16 sm:py-24 bg-white scroll-mt-20 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col gap-8 sm:gap-12">
        {/* Header + Toggle */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 sm:gap-6">
          <div className="flex flex-col gap-3 max-w-xl">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#FFF4DE] text-[#B45309] border border-[#FFB543]/50 text-xs font-bold self-start">
              <Sparkles className="size-3.5 text-[#F59E0B]" />
              <span>{badgeText}</span>
            </span>
            <h2
              ref={headingRef}
              className="text-2xl sm:text-4xl font-extrabold text-[#243B53] tracking-tight"
            >
              {titleText}
            </h2>
            <p className="text-sm text-[#486581] leading-relaxed">
              {subtitleText}
            </p>
          </div>

          <div className="pricing-toggle-pill inline-flex items-center p-1 rounded-2xl bg-[#F0F4F8] border border-[#243B53]/12 shadow-2xs self-start">
            <button
              type="button"
              onClick={() => setBilling("monthly")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                billing === "monthly"
                  ? "bg-[#243B53] text-white shadow-xs"
                  : "text-[#486581] hover:text-[#243B53]"
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setBilling("yearly")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                billing === "yearly"
                  ? "bg-gradient-to-r from-[#FFB543] to-[#F59E0B] text-white shadow-xs"
                  : "text-[#486581] hover:text-[#243B53]"
              }`}
            >
              <span>Yearly</span>
              <span
                className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold ${
                  billing === "yearly"
                    ? "bg-[#0D9488] text-white"
                    : "bg-[#CCFBF1] text-[#0F766E]"
                }`}
              >
                {discountLabel}
              </span>
            </button>
          </div>
        </div>

        {/* Plans Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {plansList.map((plan, idx) => {
            const currentUnit =
              billing === "yearly" && plan.isAnnualTotal
                ? "EGP / year"
                : "EGP / month"

            return (
              <div
                key={plan.id}
                className={`pricing-card-item h-full p-5 sm:p-7 rounded-3xl sm:rounded-[2rem] border flex flex-col justify-between gap-6 sm:gap-7 transition-shadow duration-300 hover:shadow-xl hover:shadow-[#243B53]/[0.08] ${
                  plan.featured
                    ? "bg-gradient-to-b from-[#FFF6E0] via-[#FFF0CC]/85 to-white text-[#243B53] border-2 border-[#FFB543] shadow-xl shadow-[#FFB543]/20"
                    : "bg-[#F7F9FC] text-[#243B53] border-[#243B53]/12 hover:border-[#FFB543] hover:bg-white shadow-2xs"
                }`}
              >
                <div className="flex flex-col gap-5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-col gap-1 min-w-0">
                      <h3 className="text-lg font-extrabold text-[#243B53]">
                        {plan.name}
                      </h3>
                      {plan.gradeLabel && (
                        <span className="text-[11px] font-bold text-[#627D98]">
                          {plan.gradeLabel}
                        </span>
                      )}
                    </div>
                    {plan.badge && (
                      <span className="px-3 py-1 rounded-full bg-[#243B53] text-[#FFB543] text-[10px] font-extrabold uppercase tracking-wider shadow-xs shrink-0">
                        {plan.badge}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-[#486581] leading-relaxed">
                    {plan.tagline}
                  </p>

                  <div className="flex items-baseline gap-1.5">
                    <span
                      ref={(el) => {
                        priceRefs.current[idx] = el
                      }}
                      className="text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums text-[#243B53]"
                    >
                      {(billing === "yearly"
                        ? plan.yearlyPrice
                        : plan.monthlyPrice
                      ).toLocaleString("en-US")}
                    </span>
                    <span className="text-xs font-bold text-[#D97706]">
                      {currentUnit}
                    </span>
                  </div>

                  <ul className="flex flex-col gap-3 pt-4 border-t border-[#243B53]/10">
                    {plan.features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-2.5 text-xs font-medium text-[#334E68]"
                      >
                        <CheckCircle2
                          className={`size-4 shrink-0 mt-0.5 ${
                            plan.featured ? "text-[#F59E0B]" : "text-[#0D9488]"
                          }`}
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <MagneticWrap strength={0.14} className="w-full">
                  <Link
                    href="/login"
                    className={`group w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl text-xs font-extrabold transition-all ${
                      plan.featured
                        ? "bg-gradient-to-r from-[#FFB543] to-[#F59E0B] hover:brightness-105 text-white shadow-md shadow-[#FFB543]/30"
                        : "bg-[#243B53] hover:bg-[#1D3145] text-white shadow-sm"
                    }`}
                  >
                    <span>Get Started</span>
                    <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                </MagneticWrap>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
