"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import {
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Users,
  Award,
  Radio,
  PlayCircle,
} from "lucide-react"
import {
  gsap,
  SplitText,
  useGSAP,
  registerGsapPlugins,
  EASE,
} from "../motion/gsapConfig"
import { MagneticWrap } from "../motion/MagneticWrap"
import type { LandingConfig, LandingStat } from "../types/landing.types"
import { parseStatValue } from "../utils/landingHelpers"

interface HeroSlideItem {
  src: string
  fallbackSrc: string
  alt: string
  tag: string
  caption: string
}

const DEFAULT_HERO_SLIDES: HeroSlideItem[] = [
  {
    src: "/landing-hero.jpg",
    fallbackSrc: "/landing-hero.jpg",
    alt: "Students and instructor collaborating on Innovation LMS",
    tag: "Connected Learning",
    caption: "Real-Time Classes, Smart Exams & Family Tracking",
  },
  {
    src: "/landing-hero-2.jpg",
    fallbackSrc: "/landing-hero-2.jpg",
    alt: "Instructor leading a LiveKit interactive classroom session",
    tag: "Instructor Portal",
    caption: "One-Click HD LiveKit Classrooms & Session Scheduling",
  },
  {
    src: "/landing-hero-3.jpg",
    fallbackSrc: "/landing-hero-3.jpg",
    alt: "Parent and student reviewing academic progress together",
    tag: "Parent Portal",
    caption: "Multi-Child Grade Analytics & Transparent Billing",
  },
  {
    src: "/landing-hero-4.jpg",
    fallbackSrc: "/landing-hero-4.jpg",
    alt: "Student studying structured lessons and smart exams",
    tag: "Student Portal",
    caption: "Structured Curricula, HD Videos & Auto-Graded Exams",
  },
]

const DEFAULT_HERO_BULLETS = [
  "HD Live Classrooms",
  "Instant Parent Reports",
  "Enterprise RBAC",
]

const STAT_PALETTES = [
  {
    valueColor: "text-[#F59E0B]",
    borderAccent: "border-[#FFB543]/40",
  },
  {
    valueColor: "text-[#243B53]",
    borderAccent: "border-[#243B53]/20",
  },
  {
    valueColor: "text-[#F59E0B]",
    borderAccent: "border-[#FFB543]/40",
  },
  {
    valueColor: "text-[#0D9488]",
    borderAccent: "border-[#0D9488]/30",
  },
]

const DEFAULT_STATS: LandingStat[] = [
  { id: "s1", value: "12,500+", label: "Active Students", order: 1, isActive: true },
  { id: "s2", value: "450+", label: "Live Classes Weekly", order: 2, isActive: true },
  { id: "s3", value: "4 Roles", label: "Dedicated Portals", order: 3, isActive: true },
  { id: "s4", value: "99.9%", label: "Platform Reliability", order: 4, isActive: true },
]

interface LandingHeroProps {
  config?: LandingConfig | null
  stats?: LandingStat[] | null
}

export function LandingHero({ config, stats }: LandingHeroProps = {}) {
  const sectionRef = React.useRef<HTMLElement>(null)
  const headingRef = React.useRef<HTMLHeadingElement>(null)
  const counterRefs = React.useRef<(HTMLSpanElement | null)[]>([])
  const slideRefs = React.useRef<(HTMLDivElement | null)[]>([])
  const slideImgRefs = React.useRef<(HTMLImageElement | null)[]>([])
  const captionRef = React.useRef<HTMLDivElement>(null)
  const prevSlideRef = React.useRef<number>(0)
  const [activeSlide, setActiveSlide] = React.useState(0)

  const heroBullets = React.useMemo(() => {
    const list = (config?.heroBullets ?? []).filter(
      (b): b is string => Boolean(b && b.trim())
    )
    return list.length > 0 ? list : DEFAULT_HERO_BULLETS
  }, [config?.heroBullets])

  const heroSlides = React.useMemo<HeroSlideItem[]>(() => {
    const rawUrls = Array.isArray(config?.heroImageUrl)
      ? config.heroImageUrl
      : typeof config?.heroImageUrl === "string" && config.heroImageUrl.trim()
      ? [config.heroImageUrl.trim()]
      : []

    const cleanUrls = rawUrls
      .map((u) => (typeof u === "string" ? u.trim() : ""))
      .filter(Boolean)

    if (cleanUrls.length === 0) return DEFAULT_HERO_SLIDES

    return cleanUrls.map((url, idx) => {
      const template = DEFAULT_HERO_SLIDES[idx % DEFAULT_HERO_SLIDES.length]
      return {
        src: url,
        fallbackSrc: template.fallbackSrc,
        alt: template.alt,
        tag: template.tag,
        caption: template.caption,
      }
    })
  }, [config?.heroImageUrl])

  const normalizedStats = React.useMemo(() => {
    const active = (stats ?? [])
      .filter((s) => s.isActive !== false)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    const source = active.length > 0 ? active : DEFAULT_STATS

    return source.map((item, idx) => {
      const parsed = parseStatValue(item.value)
      const palette = STAT_PALETTES[idx % STAT_PALETTES.length]
      return {
        key: `${item.id}-${item.label}-${idx}`,
        label: item.label,
        prefix: parsed.prefix,
        target: parsed.target,
        suffix: parsed.suffix,
        decimals: parsed.decimals,
        initialDisplay: parsed.display,
        valueColor: palette.valueColor,
        borderAccent: palette.borderAccent,
      }
    })
  }, [stats])

  const topPillText =
    config?.heroCardTopPill?.trim() || "LiveKit Interactive Classes"
  const floatingBadgeTitle =
    config?.heroCardFloatingBadgeTitle?.trim() || "4 Synced Portals"
  const floatingBadgeSubtitle =
    config?.heroCardFloatingBadgeSubtitle?.trim() ||
    "Student • Teacher • Parent • Admin"
  const bottomCtaText =
    config?.heroCardBottomCtaText?.trim() || "Start Now"
  const bottomMetricValue =
    config?.heroCardBottomMetricValue?.trim() || "94.8% Avg. Mastery"
  const bottomMetricLabel =
    config?.heroCardBottomMetricLabel?.trim() || "Auto-graded exam insights"

  // Auto-advance 1 image every 3 seconds (3000ms)
  React.useEffect(() => {
    if (heroSlides.length <= 1) return
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
    if (prefersReduced) return

    const interval = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % heroSlides.length)
    }, 3000)

    return () => window.clearInterval(interval)
  }, [heroSlides.length])

  // GSAP Slide Transition whenever activeSlide changes
  useGSAP(
    () => {
      registerGsapPlugins()
      const prevIdx = prevSlideRef.current
      if (prevIdx === activeSlide) return
      prevSlideRef.current = activeSlide

      const incomingWrap = slideRefs.current[activeSlide]
      const incomingImg = slideImgRefs.current[activeSlide]
      const outgoingWrap = slideRefs.current[prevIdx]

      slideRefs.current.forEach((el, i) => {
        if (!el) return
        if (i === activeSlide) {
          gsap.set(el, { zIndex: 20 })
        } else if (i === prevIdx) {
          gsap.set(el, { zIndex: 10 })
        } else {
          gsap.set(el, { zIndex: 1, opacity: 0 })
        }
      })

      if (incomingWrap && incomingImg) {
        gsap.fromTo(
          incomingWrap,
          {
            opacity: 1,
            clipPath: "inset(0% 0% 0% 100%)",
          },
          {
            opacity: 1,
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 0.65,
            ease: EASE.curtain,
            overwrite: true,
          }
        )

        gsap.fromTo(
          incomingImg,
          { scale: 1.12 },
          {
            scale: 1,
            duration: 0.85,
            ease: EASE.editorial,
            overwrite: true,
          }
        )
      }

      if (outgoingWrap) {
        gsap.to(outgoingWrap, {
          opacity: 0.85,
          duration: 0.55,
          ease: "power2.out",
          overwrite: true,
        })
      }

      if (captionRef.current) {
        gsap.fromTo(
          captionRef.current,
          { y: 8, opacity: 0.35 },
          {
            y: 0,
            opacity: 1,
            duration: 0.4,
            ease: EASE.editorial,
            overwrite: true,
          }
        )
      }
    },
    { dependencies: [activeSlide] }
  )

  useGSAP(
    () => {
      registerGsapPlugins()
      const mm = gsap.matchMedia()

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        let splitHeading: SplitText | null = null

        if (headingRef.current) {
          splitHeading = SplitText.create(headingRef.current, {
            type: "lines,words",
            mask: "lines",
            linesClass: "hero-split-line",
          })
        }

        const heroTl = gsap.timeline({
          defaults: { ease: EASE.editorial },
          delay: 0.08,
        })

        heroTl
          .from(".hero-eyebrow", {
            clipPath: "inset(0% 100% 0% 0% round 999px)",
            opacity: 0,
            duration: 0.75,
            ease: EASE.curtain,
          })
          .from(
            splitHeading ? splitHeading.lines : headingRef.current,
            {
              yPercent: 112,
              opacity: 0,
              duration: 0.95,
              stagger: 0.09,
              ease: EASE.editorial,
            },
            "-=0.45"
          )
          .from(
            ".hero-subtext",
            {
              y: 22,
              opacity: 0,
              duration: 0.75,
            },
            "-=0.55"
          )
          .from(
            ".hero-cta-item",
            {
              y: 20,
              opacity: 0,
              duration: 0.65,
              stagger: 0.1,
            },
            "-=0.5"
          )
          .from(
            ".hero-trust-item",
            {
              y: 14,
              opacity: 0,
              duration: 0.5,
              stagger: 0.07,
            },
            "-=0.35"
          )
          .from(
            ".hero-image-curtain",
            {
              clipPath: "inset(100% 0% 0% 0% round 28px)",
              duration: 1.05,
              ease: EASE.curtain,
            },
            0.18
          )
          .from(
            ".hero-overlay-pill",
            {
              y: 20,
              opacity: 0,
              scale: 0.95,
              duration: 0.65,
              stagger: 0.12,
              ease: EASE.snap,
            },
            "-=0.55"
          )

        gsap.to(".hero-slides-parallax", {
          yPercent: 7,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        })

        gsap.to(".hero-parallax-top-badge", {
          y: -44,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        })

        gsap.to(".hero-parallax-bottom-badge", {
          y: 34,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        })

        gsap.to(".hero-orb-orange", {
          y: 80,
          x: -30,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        })

        gsap.to(".hero-orb-navy", {
          y: -60,
          x: 24,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        })

        gsap.from(".hero-stat-card", {
          y: 28,
          opacity: 0,
          duration: 0.7,
          stagger: 0.08,
          ease: EASE.editorial,
          scrollTrigger: {
            trigger: ".hero-stats-grid",
            start: "top 92%",
            once: true,
            onEnter: () => {
              normalizedStats.forEach((stat, idx) => {
                const el = counterRefs.current[idx]
                if (!el || stat.target === null) return
                const proxy = { val: 0 }
                gsap.to(proxy, {
                  val: stat.target,
                  duration: 1.4,
                  delay: idx * 0.08,
                  ease: "power2.out",
                  onUpdate: () => {
                    const formatted =
                      stat.decimals > 0
                        ? proxy.val.toFixed(stat.decimals)
                        : Math.round(proxy.val).toLocaleString("en-US")
                    el.textContent = `${stat.prefix}${formatted}${stat.suffix}`
                  },
                })
              })
            },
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

  const safeSlideIndex = activeSlide % heroSlides.length
  const currentSlide = heroSlides[safeSlideIndex]
  const totalPadded = String(heroSlides.length).padStart(2, "0")
  const activePadded = String(safeSlideIndex + 1).padStart(2, "0")
  const slideLabel =
    heroSlides.length === 1 && config?.heroCardBottomLabel?.trim()
      ? config.heroCardBottomLabel.trim()
      : `${currentSlide.tag} • ${activePadded} / ${totalPadded}`

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-gradient-to-br from-[#FFF6E5] via-[#FFFBF2] to-[#F0F4F8] pt-24 pb-14 sm:pt-28 sm:pb-20 md:pt-36 md:pb-24 text-[#243B53]"
    >
      {/* Parallax Ambient Atmosphere (Zero Black) */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(36,59,83,0.07)_1px,transparent_0)] [background-size:28px_28px] pointer-events-none" />
      <div className="hero-orb-orange absolute -top-24 left-1/4 size-[340px] sm:size-[480px] rounded-full bg-[#FFB543]/25 blur-3xl pointer-events-none will-change-transform" />
      <div className="hero-orb-navy absolute bottom-0 right-0 size-[300px] sm:size-[420px] rounded-full bg-[#243B53]/10 blur-3xl pointer-events-none will-change-transform" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-10 items-center">
          {/* Left Column */}
          <div className="lg:col-span-6 flex flex-col gap-5 sm:gap-6">
            <div className="hero-eyebrow inline-flex items-center gap-2 px-3.5 sm:px-4 py-1.5 rounded-full bg-[#243B53] text-white text-[11px] sm:text-xs font-bold self-start shadow-md shadow-[#243B53]/15 max-w-full">
              <Sparkles className="size-3.5 text-[#FFB543] shrink-0" />
              <span className="truncate">All-in-One Multi-Portal Learning Platform</span>
            </div>

            <h1
              ref={headingRef}
              className="text-3xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight leading-[1.12] sm:leading-[1.1] text-[#243B53]"
            >
              Empower Every{" "}
              <span className="text-[#EA8C14]">
                Student, Teacher &amp; Parent
              </span>{" "}
              in One Place
            </h1>

            <p className="hero-subtext text-sm sm:text-base text-[#486581] leading-relaxed max-w-xl">
              A refined LMS ecosystem uniting{" "}
              <strong className="text-[#243B53]">HD LiveKit classrooms</strong>,{" "}
              <strong className="text-[#243B53]">structured curricula</strong>,{" "}
              <strong className="text-[#243B53]">smart online exams</strong>,{" "}
              <strong className="text-[#243B53]">parent grade tracking</strong>,
              and transparent tuition billing.
            </p>

            {/* Primary Orange (60%) + Secondary Navy (30%) Magnetic CTAs */}
            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 sm:gap-3.5 pt-1">
              <div className="hero-cta-item w-full sm:w-auto">
                <MagneticWrap strength={0.22}>
                  <Link
                    href="/login"
                    className="group relative overflow-hidden inline-flex w-full sm:w-auto items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#FFB543] to-[#F59E0B] text-white font-extrabold text-sm shadow-lg shadow-[#FFB543]/35 transition-shadow hover:shadow-xl hover:shadow-[#FFB543]/40"
                  >
                    <span className="relative z-10">Sign In to Your Portal</span>
                    <ArrowRight className="relative z-10 size-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                </MagneticWrap>
              </div>

              <div className="hero-cta-item w-full sm:w-auto">
                <MagneticWrap strength={0.2}>
                  <a
                    href="#portals"
                    className="group inline-flex w-full sm:w-auto items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[#243B53] hover:bg-[#1D3145] text-white font-bold text-sm shadow-md shadow-[#243B53]/20 transition-colors"
                  >
                    <PlayCircle className="size-4 text-[#FFB543] transition-transform duration-300 group-hover:scale-110" />
                    <span>Explore 4 Portals</span>
                  </a>
                </MagneticWrap>
              </div>
            </div>

            {/* 10% Teal Accent Checkmarks (Dynamic heroBullets) */}
            <div className="flex flex-wrap items-center gap-x-4 sm:gap-x-5 gap-y-2 pt-1 sm:pt-2 text-xs font-semibold text-[#334E68]">
              {heroBullets.map((bullet) => (
                <span
                  key={bullet}
                  className="hero-trust-item flex items-center gap-1.5"
                >
                  <CheckCircle2 className="size-4 text-[#0D9488] shrink-0" />
                  {bullet}
                </span>
              ))}
            </div>
          </div>

          {/* Right Column: Dynamic Animated Showcase (3s interval) */}
          <div className="lg:col-span-6 relative">
            <div className="hero-image-curtain relative rounded-3xl sm:rounded-[2.25rem] p-2 sm:p-2.5 bg-white border-2 border-[#FFB543]/50 shadow-2xl shadow-[#243B53]/12 will-change-transform">
              <div className="relative overflow-hidden rounded-[1.25rem] sm:rounded-[1.75rem] aspect-[4/5] sm:aspect-[4/3] bg-[#FFF4DE]">
                {/* Stacked GSAP Clip-Path Stage */}
                <div className="hero-slides-parallax absolute inset-0 will-change-transform">
                  {heroSlides.map((slide, idx) => (
                    <div
                      key={`${slide.src}-${idx}`}
                      ref={(el) => {
                        slideRefs.current[idx] = el
                      }}
                      style={{
                        zIndex: idx === 0 ? 20 : 1,
                        opacity: idx === 0 ? 1 : 0,
                      }}
                      className="absolute inset-0 will-change-transform"
                    >
                      <Image
                        ref={(el) => {
                          slideImgRefs.current[idx] = el
                        }}
                        src={slide.src}
                        alt={slide.alt}
                        fill
                        priority={idx === 0}
                        sizes="(max-width: 1024px) 100vw, 50vw"
                        onError={(e) => {
                          const target = e.currentTarget
                          if (target.dataset.fallbackApplied) return
                          target.dataset.fallbackApplied = "true"
                          target.src = slide.fallbackSrc
                        }}
                        className="object-cover will-change-transform"
                      />
                    </div>
                  ))}
                </div>

                {/* Soft Navy Tint Gradient Scrim for Legible Caption Overlay */}
                <div className="absolute inset-x-0 bottom-0 h-48 sm:h-44 bg-gradient-to-t from-[#243B53]/80 via-[#243B53]/25 to-transparent pointer-events-none z-30" />

                {/* Top-Left Live Pill Overlay */}
                <div className="hero-overlay-pill absolute top-3 left-3 sm:top-4 sm:left-4 z-30 inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full bg-white/95 backdrop-blur-md border border-[#FFB543]/40 shadow-md max-w-[calc(100%-6.25rem)]">
                  <span className="size-2 rounded-full bg-[#0D9488] animate-pulse shrink-0" />
                  <Radio className="size-3.5 text-[#F59E0B] shrink-0 hidden min-[380px]:block" />
                  <span className="text-[10px] sm:text-[11px] font-extrabold text-[#243B53] truncate">
                    {topPillText}
                  </span>
                </div>

                {/* Slide Progress Indicators */}
                {heroSlides.length > 1 && (
                  <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-30 flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-full bg-white/90 backdrop-blur-md border border-[#243B53]/10 shadow-sm">
                    {heroSlides.map((s, idx) => (
                      <button
                        key={`${s.src}-dot-${idx}`}
                        type="button"
                        onClick={() => setActiveSlide(idx)}
                        aria-label={`Show slide ${idx + 1}: ${s.tag}`}
                        className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                          idx === safeSlideIndex
                            ? "w-5 sm:w-6 bg-gradient-to-r from-[#FFB543] to-[#F59E0B]"
                            : "w-1.5 bg-[#243B53]/25 hover:bg-[#243B53]/50"
                        }`}
                      />
                    ))}
                  </div>
                )}

                {/* Bottom Dynamic Caption Overlay on Image */}
                <div className="hero-overlay-pill absolute inset-x-3 bottom-3 sm:inset-x-4 sm:bottom-4 z-30 p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-white/94 backdrop-blur-md border border-[#FFB543]/40 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
                  <div ref={captionRef} className="min-w-0">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#D97706] block">
                      {slideLabel}
                    </span>
                    <p className="text-xs sm:text-sm font-extrabold text-[#243B53] line-clamp-2 sm:truncate">
                      {currentSlide.caption}
                    </p>
                  </div>
                  <Link
                    href="/login"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#FFB543] to-[#F59E0B] text-white text-xs font-extrabold shrink-0 shadow-sm hover:brightness-105 transition-all"
                  >
                    <span>{bottomCtaText}</span>
                    <ArrowRight className="size-3.5" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Parallax Layer 1 — Top Right Navy Pill */}
            <div className="hero-overlay-pill hero-parallax-top-badge hidden lg:flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-[#243B53] text-white shadow-xl shadow-[#243B53]/25 border border-[#334E68] absolute -top-5 -right-3 z-40 will-change-transform">
              <span className="size-9 rounded-xl bg-[#FFB543] text-[#243B53] flex items-center justify-center">
                <Users className="size-5" />
              </span>
              <div>
                <span className="text-xs font-extrabold block leading-tight">
                  {floatingBadgeTitle}
                </span>
                <span className="text-[10px] text-[#BCCCDC]">
                  {floatingBadgeSubtitle}
                </span>
              </div>
            </div>

            {/* Parallax Layer 2 — Bottom Left Teal Pill */}
            <div className="hero-overlay-pill hero-parallax-bottom-badge hidden lg:flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-white/95 backdrop-blur-md text-[#243B53] shadow-xl shadow-[#243B53]/10 border border-[#0D9488]/30 absolute -bottom-5 -left-4 z-40 will-change-transform">
              <span className="size-9 rounded-xl bg-[#CCFBF1] text-[#0D9488] flex items-center justify-center">
                <Award className="size-5" />
              </span>
              <div>
                <span className="text-xs font-extrabold block leading-tight">
                  {bottomMetricValue}
                </span>
                <span className="text-[10px] text-[#486581]">
                  {bottomMetricLabel}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll-Triggered Animated Counter Strip */}
        <div className="hero-stats-grid mt-10 sm:mt-16 grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          {normalizedStats.map((stat, idx) => (
            <div
              key={stat.key}
              className={`hero-stat-card p-4 sm:p-5 rounded-2xl bg-white/95 border ${stat.borderAccent} shadow-xs flex flex-col gap-1`}
            >
              <span
                ref={(el) => {
                  counterRefs.current[idx] = el
                }}
                className={`text-xl sm:text-3xl font-extrabold tracking-tight tabular-nums ${stat.valueColor}`}
              >
                {stat.initialDisplay}
              </span>
              <span className="text-[11px] sm:text-xs font-semibold text-[#486581]">
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
