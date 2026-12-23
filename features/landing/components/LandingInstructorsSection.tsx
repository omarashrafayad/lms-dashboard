"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import {
  ChevronLeft,
  ChevronRight,
  Star,
  Users,
  Video,
  ArrowRight,
  GraduationCap,
  Award,
  Calendar,
} from "lucide-react"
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
  LandingInstructor,
} from "../types/landing.types"
import { mapApiInstructorsToView } from "../utils/landingHelpers"

const CARDS_PER_SLIDE = 2

interface LandingInstructorsSectionProps {
  config?: LandingConfig | null
  instructors?: LandingInstructor[] | null
}

export function LandingInstructorsSection({
  config,
  instructors,
}: LandingInstructorsSectionProps = {}) {
  const sectionRef = React.useRef<HTMLElement>(null)
  const headingRef = React.useRef<HTMLHeadingElement>(null)
  const sliderTrackRef = React.useRef<HTMLDivElement>(null)
  const directionRef = React.useRef<1 | -1>(1)
  const prevSlideRef = React.useRef<number>(0)
  const isHoveredRef = React.useRef<boolean>(false)
  const [slideIndex, setSlideIndex] = React.useState(0)

  const instructorsList = React.useMemo(
    () => mapApiInstructorsToView(instructors),
    [instructors]
  )

  const totalSlides = Math.max(
    1,
    Math.ceil(instructorsList.length / CARDS_PER_SLIDE)
  )

  const safeSlideIndex = slideIndex % totalSlides

  const visibleInstructors = React.useMemo(() => {
    const start = safeSlideIndex * CARDS_PER_SLIDE
    return instructorsList.slice(start, start + CARDS_PER_SLIDE)
  }, [instructorsList, safeSlideIndex])

  const goNext = React.useCallback(() => {
    directionRef.current = 1
    setSlideIndex((prev) => (prev + 1) % totalSlides)
  }, [totalSlides])

  const goPrev = React.useCallback(() => {
    directionRef.current = -1
    setSlideIndex((prev) => (prev - 1 + totalSlides) % totalSlides)
  }, [totalSlides])

  const goToSlide = (targetIdx: number) => {
    if (targetIdx === safeSlideIndex) return
    directionRef.current = targetIdx > safeSlideIndex ? 1 : -1
    setSlideIndex(targetIdx)
  }

  // Gentle auto-advance every 5.5s (pauses on hover)
  React.useEffect(() => {
    if (totalSlides <= 1) return
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
    if (prefersReduced) return

    const timer = window.setInterval(() => {
      if (!isHoveredRef.current) {
        directionRef.current = 1
        setSlideIndex((prev) => (prev + 1) % totalSlides)
      }
    }, 5500)

    return () => window.clearInterval(timer)
  }, [totalSlides])

  // Section scroll entrance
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
              { yPercent: 0, opacity: 1, duration: 0.8, stagger: 0.08 }
            ).fromTo(
              ".inst-slide-card",
              { y: 28, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.65,
                stagger: 0.1,
                clearProps: "transform",
              },
              "-=0.4"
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

  // GSAP 2-Card Slider Choreography on Slide Change
  useGSAP(
    () => {
      if (prevSlideRef.current === safeSlideIndex) return
      prevSlideRef.current = safeSlideIndex

      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
      if (prefersReduced || !sliderTrackRef.current) return

      const dir = directionRef.current
      gsap.fromTo(
        ".inst-slide-card",
        {
          x: dir * 64,
          opacity: 0,
          scale: 0.96,
        },
        {
          x: 0,
          opacity: 1,
          scale: 1,
          duration: 0.65,
          stagger: 0.09,
          ease: EASE.editorial,
          clearProps: "transform",
          overwrite: true,
        }
      )
    },
    { scope: sliderTrackRef, dependencies: [safeSlideIndex] }
  )

  const badgeText = config?.instructorsBadge?.trim() || "Expert Faculty"
  const titleText =
    config?.instructorsTitle?.trim() ||
    "Learn Live with Egypt's Top Subject Instructors"
  const subtitleText =
    config?.instructorsSubtitle?.trim() ||
    "Every instructor is vetted across national and international tracks—click any profile to explore their bio, courses, and live availability."

  return (
    <section
      ref={sectionRef}
      id="instructors"
      onMouseEnter={() => {
        isHoveredRef.current = true
      }}
      onMouseLeave={() => {
        isHoveredRef.current = false
      }}
      className="py-16 sm:py-24 bg-gradient-to-b from-white via-[#FFFBF3]/60 to-[#F7F9FC] border-b border-[#243B53]/10 scroll-mt-20 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col gap-8 sm:gap-12">
        {/* Header + Slider Controls */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 sm:gap-6">
          <div className="flex flex-col gap-3 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#FFF4DE] text-[#B45309] border border-[#FFB543]/50 text-xs font-bold self-start">
              <GraduationCap className="size-3.5 text-[#F59E0B]" />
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

          {/* Slider Arrows & Counter */}
          {totalSlides > 1 && (
            <div className="flex items-center gap-2.5 sm:gap-3 self-start md:self-auto">
              <span className="text-xs font-extrabold text-[#627D98] tabular-nums mr-1">
                {String(safeSlideIndex + 1).padStart(2, "0")} /{" "}
                {String(totalSlides).padStart(2, "0")}
              </span>
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous instructors"
                className="size-10 sm:size-11 rounded-xl sm:rounded-2xl bg-white border border-[#243B53]/15 hover:border-[#FFB543] hover:bg-[#FFF8EB] text-[#243B53] flex items-center justify-center shadow-2xs transition-all cursor-pointer"
              >
                <ChevronLeft className="size-5" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next instructors"
                className="size-10 sm:size-11 rounded-xl sm:rounded-2xl bg-[#243B53] hover:bg-[#1D3145] text-white flex items-center justify-center shadow-md shadow-[#243B53]/15 transition-all cursor-pointer"
              >
                <ChevronRight className="size-5 text-[#FFB543]" />
              </button>
            </div>
          )}
        </div>

        {/* Exactly 2 Instructor Cards Slider */}
        <div
          ref={sliderTrackRef}
          className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6"
        >
          {visibleInstructors.map((inst) => (
            <Link
              key={inst.id}
              href={`/instructors/${inst.id}`}
              className="inst-slide-card group rounded-3xl sm:rounded-[2rem] bg-white border border-[#243B53]/12 hover:border-[#FFB543] shadow-sm hover:shadow-xl hover:shadow-[#243B53]/[0.08] transition-all duration-300 overflow-hidden flex flex-col sm:flex-row"
            >
              {/* Instructor Portrait */}
              <div className="relative sm:w-48 lg:w-52 shrink-0 aspect-[16/10] sm:aspect-auto bg-[#FFF4DE] overflow-hidden">
                <Image
                  src={inst.avatar}
                  alt={inst.name}
                  fill
                  sizes="(max-width: 640px) 100vw, 224px"
                  onError={(e) => {
                    const target = e.currentTarget
                    if (target.dataset.fallbackApplied) return
                    target.dataset.fallbackApplied = "true"
                    target.src = "/landing-hero-2.jpg"
                  }}
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/92 backdrop-blur-md text-[11px] font-extrabold text-[#243B53] shadow-xs">
                  <Star className="size-3.5 fill-[#FFB543] text-[#FFB543]" />
                  <span>{inst.rating.toFixed(1)}</span>
                </div>
              </div>

              {/* Instructor Info */}
              <div className="p-4 sm:p-6 flex flex-col justify-between gap-4 flex-1 min-w-0">
                <div className="flex flex-col gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#FFF4DE] text-[#B45309] border border-[#FFB543]/40 text-[10px] font-extrabold uppercase tracking-wider">
                      {inst.subject}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#F0F4F8] text-[#243B53] text-[10px] font-bold">
                      {inst.isFromApi
                        ? inst.availabilityStatus
                        : `${inst.experienceYears}+ yrs exp`}
                    </span>
                  </div>

                  <h3 className="text-lg sm:text-xl font-extrabold text-[#243B53] group-hover:text-[#D97706] transition-colors truncate">
                    {inst.name}
                  </h3>
                  <p className="text-xs font-semibold text-[#627D98] truncate">
                    {inst.title}
                  </p>
                  <p className="text-xs text-[#486581] leading-relaxed line-clamp-2 mt-0.5">
                    {inst.shortBio}
                  </p>
                </div>

                {/* Metrics + View Details */}
                <div className="pt-3.5 border-t border-[#243B53]/10 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3 text-[11px] font-bold text-[#334E68]">
                    {inst.isFromApi ? (
                      <>
                        <span className="flex items-center gap-1">
                          <GraduationCap className="size-3.5 text-[#0D9488]" />
                          {inst.stages[0] || "All Stages"}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="size-3.5 text-[#F59E0B]" />
                          {inst.availabilitySlotsCount}{" "}
                          {inst.availabilitySlotsCount === 1 ? "slot" : "slots"}
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="flex items-center gap-1">
                          <Users className="size-3.5 text-[#0D9488]" />
                          {inst.studentsCount.toLocaleString()}
                        </span>
                        <span className="flex items-center gap-1">
                          <Video className="size-3.5 text-[#F59E0B]" />
                          {inst.sessionsCompleted} classes
                        </span>
                      </>
                    )}
                  </div>

                  <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#D97706] group-hover:translate-x-0.5 transition-transform">
                    <span>View Details</span>
                    <ArrowRight className="size-3.5" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Bottom Dots + Show More CTA */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-5 pt-2">
          <div className="flex items-center gap-2">
            {Array.from({ length: totalSlides }).map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => goToSlide(idx)}
                aria-label={`Go to instructor slide ${idx + 1}`}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === safeSlideIndex
                    ? "w-8 bg-gradient-to-r from-[#FFB543] to-[#F59E0B]"
                    : "w-2 bg-[#243B53]/20 hover:bg-[#243B53]/45"
                }`}
              />
            ))}
          </div>

          <div className="w-full sm:w-auto">
            <MagneticWrap strength={0.2}>
              <Link
                href="/instructors"
                className="group inline-flex w-full sm:w-auto items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#FFB543] to-[#F59E0B] hover:brightness-105 text-white font-extrabold text-xs shadow-md shadow-[#FFB543]/30 transition-all"
              >
                <Award className="size-4" />
                <span>Show More Instructors ({instructorsList.length})</span>
                <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </MagneticWrap>
          </div>
        </div>
      </div>
    </section>
  )
}
