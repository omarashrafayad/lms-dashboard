"use client"

import * as React from "react"
import Link from "next/link"
import { ChevronDown, ArrowRight, Sparkles } from "lucide-react"
import {
  gsap,
  ScrollTrigger,
  SplitText,
  useGSAP,
  registerGsapPlugins,
  EASE,
} from "../motion/gsapConfig"
import { MagneticWrap } from "../motion/MagneticWrap"
import { LandingFooter } from "./LandingFooter"
import type { LandingConfig, LandingFaq } from "../types/landing.types"
import { resolveLandingHref } from "../utils/landingHelpers"

const DEFAULT_FAQS = [
  {
    id: "faq-1",
    q: "How does automatic role routing work after login?",
    a: "Once you sign in with your credentials, the platform detects your role (Student, Instructor, Parent, or Admin) and redirects you straight into your dedicated portal with role-appropriate navigation and security.",
  },
  {
    id: "faq-2",
    q: "Can a parent monitor more than one child from the same account?",
    a: "Yes. The Parent Portal includes a built-in child context switcher allowing guardians to move between children in one click to inspect subject grades, monthly performance trends, upcoming exams, and tuition invoices.",
  },
  {
    id: "faq-3",
    q: "Do live classes require external video software?",
    a: "No external downloads are needed. Live interactive tutoring and group classes run directly inside the browser using LiveKit WebRTC with audio, video, screen sharing, and live chat.",
  },
  {
    id: "faq-4",
    q: "How are admin staff permissions managed?",
    a: "Administrators can create custom roles with granular Role-Based Access Control (RBAC) permissions—controlling visibility for users, curriculum, exams, subscriptions, coupons, and reports.",
  },
]

interface LandingFaqAndFooterProps {
  config?: LandingConfig | null
  faqs?: LandingFaq[] | null
}

export function LandingFaqAndFooter({
  config,
  faqs,
}: LandingFaqAndFooterProps = {}) {
  const wrapperRef = React.useRef<HTMLDivElement>(null)
  const faqHeadingRef = React.useRef<HTMLHeadingElement>(null)
  const answerRefs = React.useRef<(HTMLDivElement | null)[]>([])
  const [openIdx, setOpenIdx] = React.useState<number | null>(0)

  const faqsList = React.useMemo(() => {
    const active = (faqs ?? [])
      .filter((f) => f.isActive !== false)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))

    if (active.length === 0) return DEFAULT_FAQS

    return active.map((item, idx) => ({
      id: item.id || `faq-${idx}`,
      q: item.question,
      a: item.answer,
    }))
  }, [faqs])

  const faqBadge = config?.faqBadge?.trim() || "Frequently Asked Questions"
  const faqTitle = config?.faqTitle?.trim() || "Got Questions? We Have Answers."

  const bottomCtaBadge =
    config?.bottomCtaBadge?.trim() || "Ready to Get Started?"
  const bottomCtaTitle =
    config?.bottomCtaTitle?.trim() ||
    "Step Into Your Unified Learning Portal Today"
  const bottomCtaSubtitle =
    config?.bottomCtaSubtitle?.trim() ||
    "Access courses, live classrooms, exam analytics, and parent progress tracking from one refined workspace."
  const bottomCtaButtonText =
    config?.bottomCtaButtonText?.trim() || "Sign In Now"
  const bottomCtaButtonUrl = resolveLandingHref(
    config?.bottomCtaButtonUrl,
    "/login"
  )

  useGSAP(
    () => {
      registerGsapPlugins()
      const mm = gsap.matchMedia()

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        let splitFaq: SplitText | null = null
        if (faqHeadingRef.current) {
          splitFaq = SplitText.create(faqHeadingRef.current, {
            type: "lines",
            mask: "lines",
          })
        }

        ScrollTrigger.create({
          trigger: ".faq-section",
          start: "top 88%",
          once: true,
          onEnter: () => {
            gsap.fromTo(
              splitFaq ? splitFaq.lines : faqHeadingRef.current,
              { yPercent: 105, opacity: 0 },
              {
                yPercent: 0,
                opacity: 1,
                duration: 0.8,
                stagger: 0.08,
                ease: EASE.editorial,
              }
            )
          },
        })

        gsap.utils.toArray<HTMLElement>(".faq-row").forEach((row, idx) => {
          ScrollTrigger.create({
            trigger: row,
            start: "top 92%",
            once: true,
            onEnter: () => {
              gsap.fromTo(
                row,
                { x: idx % 2 === 0 ? -32 : 32, opacity: 0 },
                {
                  x: 0,
                  opacity: 1,
                  duration: 0.68,
                  ease: EASE.editorial,
                  clearProps: "transform",
                }
              )
            },
          })
        })

        gsap.fromTo(
          ".cta-banner-shell",
          {
            scale: 0.92,
            clipPath: "inset(8% 3% 0% 3% round 36px)",
          },
          {
            scale: 1,
            clipPath: "inset(0% 0% 0% 0% round 36px)",
            ease: "none",
            scrollTrigger: {
              trigger: ".cta-section",
              start: "top 92%",
              end: "top 40%",
              scrub: 0.7,
            },
          }
        )

        gsap.to(".cta-orb-orange", {
          x: -45,
          y: 25,
          ease: "none",
          scrollTrigger: {
            trigger: ".cta-section",
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        })

        gsap.to(".cta-orb-teal", {
          x: 40,
          y: -25,
          ease: "none",
          scrollTrigger: {
            trigger: ".cta-section",
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        })

        ScrollTrigger.create({
          trigger: ".landing-footer",
          start: "top 96%",
          once: true,
          onEnter: () => {
            gsap.fromTo(
              ".footer-reveal-item",
              { y: 24, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.7,
                stagger: 0.09,
                ease: EASE.editorial,
                clearProps: "transform",
              }
            )
          },
        })

        return () => {
          splitFaq?.revert()
        }
      })

      return () => mm.revert()
    },
    { scope: wrapperRef }
  )

  useGSAP(
    () => {
      answerRefs.current.forEach((el, idx) => {
        if (!el) return
        const isOpen = openIdx === idx
        gsap.to(el, {
          height: isOpen ? "auto" : 0,
          opacity: isOpen ? 1 : 0,
          duration: 0.38,
          ease: EASE.editorial,
          overwrite: true,
        })
      })
    },
    { dependencies: [openIdx] }
  )

  return (
    <div ref={wrapperRef}>
      {/* FAQ Section */}
      <section
        id="faq"
        className="faq-section py-16 sm:py-24 bg-[#F7F9FC] border-t border-[#243B53]/10 scroll-mt-20 overflow-hidden"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 flex flex-col gap-8 sm:gap-12">
          <div className="text-center flex flex-col items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#FFF4DE] text-[#B45309] border border-[#FFB543]/50 text-xs font-bold">
              {faqBadge}
            </span>
            <h2
              ref={faqHeadingRef}
              className="text-2xl sm:text-4xl font-extrabold text-[#243B53] tracking-tight"
            >
              {faqTitle}
            </h2>
          </div>

          <div className="flex flex-col gap-3 sm:gap-3.5">
            {faqsList.map((item, idx) => {
              const isOpen = openIdx === idx
              return (
                <div
                  key={item.id}
                  className={`faq-row rounded-2xl border bg-white overflow-hidden transition-colors ${
                    isOpen
                      ? "border-[#FFB543] shadow-md shadow-[#FFB543]/12"
                      : "border-[#243B53]/12 hover:border-[#FFB543]/60"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                    className="w-full px-4 sm:px-6 py-4 sm:py-4.5 flex items-center justify-between gap-3 sm:gap-4 text-left cursor-pointer"
                  >
                    <span className="text-xs sm:text-sm font-extrabold text-[#243B53]">
                      {item.q}
                    </span>
                    <span
                      className={`size-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                        isOpen
                          ? "bg-[#243B53] text-[#FFB543]"
                          : "bg-[#F0F4F8] text-[#486581]"
                      }`}
                    >
                      <ChevronDown
                        className={`size-4 transition-transform duration-300 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </span>
                  </button>

                  <div
                    ref={(el) => {
                      answerRefs.current[idx] = el
                    }}
                    style={{
                      height: idx === 0 ? "auto" : 0,
                      opacity: idx === 0 ? 1 : 0,
                    }}
                    className="overflow-hidden"
                  >
                    <p className="px-4 sm:px-6 pb-4 sm:pb-5 text-xs sm:text-sm text-[#486581] leading-relaxed">
                      {item.a}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Final Orange + Navy (#243B53) CTA Curtain Banner */}
      <section className="cta-section py-12 sm:py-16 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="cta-banner-shell relative overflow-hidden rounded-3xl sm:rounded-[2.25rem] bg-gradient-to-r from-[#243B53] via-[#2D4A68] to-[#243B53] border border-[#334E68] p-6 sm:p-10 lg:p-14 shadow-2xl shadow-[#243B53]/20 flex flex-col lg:flex-row lg:items-center justify-between gap-6 sm:gap-8 text-white will-change-transform">
            <div className="cta-orb-orange absolute -right-12 -top-12 size-72 rounded-full bg-[#FFB543]/25 blur-3xl pointer-events-none will-change-transform" />
            <div className="cta-orb-teal absolute left-1/3 -bottom-16 size-60 rounded-full bg-[#0D9488]/20 blur-3xl pointer-events-none will-change-transform" />

            <div className="relative z-10 flex flex-col gap-3 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFB543]/20 text-[#FFB543] border border-[#FFB543]/35 text-xs font-bold self-start">
                <Sparkles className="size-3.5" />
                <span>{bottomCtaBadge}</span>
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
                {bottomCtaTitle}
              </h2>
              <p className="text-xs sm:text-sm text-[#D9E2EC] leading-relaxed">
                {bottomCtaSubtitle}
              </p>
            </div>

            <div className="relative z-10 flex flex-wrap items-center gap-3 w-full sm:w-auto shrink-0">
              <div className="w-full sm:w-auto">
                <MagneticWrap strength={0.24}>
                  <Link
                    href={bottomCtaButtonUrl}
                    className="group inline-flex w-full sm:w-auto items-center justify-center gap-2 px-7 py-3.5 sm:py-4 rounded-2xl bg-gradient-to-r from-[#FFB543] to-[#F59E0B] hover:brightness-105 text-white font-extrabold text-sm shadow-lg shadow-[#FFB543]/30 transition-all"
                  >
                    <span>{bottomCtaButtonText}</span>
                    <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                </MagneticWrap>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Upgraded Multi-Column Footer with Social Links & App Store / Google Play */}
      <LandingFooter config={config} />
    </div>
  )
}
