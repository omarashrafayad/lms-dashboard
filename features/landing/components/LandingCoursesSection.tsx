"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import {
  BookOpen,
  Clock,
  Star,
  Users,
  ArrowRight,
  PlayCircle,
  Sparkles,
  Globe,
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
import type { LandingConfig, LandingCourse } from "../types/landing.types"
import { mapApiCoursesToView } from "../utils/landingHelpers"

interface LandingCoursesSectionProps {
  config?: LandingConfig | null
  courses?: LandingCourse[] | null
}

export function LandingCoursesSection({
  config,
  courses,
}: LandingCoursesSectionProps = {}) {
  const sectionRef = React.useRef<HTMLElement>(null)
  const headingRef = React.useRef<HTMLHeadingElement>(null)

  const coursesList = React.useMemo(
    () => mapApiCoursesToView(courses),
    [courses]
  )
  const featuredCourses = coursesList.slice(0, 3)

  const badgeText =
    config?.coursesBadge?.trim() || "Featured Curriculum Courses"
  const titleText =
    config?.coursesTitle?.trim() ||
    "Structured Courses Aligned to Your Grade & Track"
  const subtitleText =
    config?.coursesSubtitle?.trim() ||
    "Each course combines HD lesson recordings, downloadable PDF study packs, and timed chapter quizzes synced to your student and parent portals."
  const ctaText = config?.coursesCtaText?.trim() || "Browse All Courses"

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
              ".landing-course-card",
              { y: 32, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.7,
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

  return (
    <section
      ref={sectionRef}
      id="courses"
      className="py-16 sm:py-24 bg-white border-b border-[#243B53]/10 scroll-mt-20 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col gap-8 sm:gap-12">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 sm:gap-6">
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

          <div className="w-full sm:w-auto">
            <MagneticWrap strength={0.2}>
              <Link
                href="/explore/courses"
                className="group inline-flex w-full sm:w-auto items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#243B53] hover:bg-[#1D3145] text-white font-bold text-xs shadow-md shadow-[#243B53]/15 transition-all"
              >
                <BookOpen className="size-4 text-[#FFB543]" />
                <span>
                  {ctaText} ({coursesList.length})
                </span>
                <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </MagneticWrap>
          </div>
        </div>

        {/* Featured Courses Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {featuredCourses.map((course) => (
            <Link
              key={course.id}
              href={`/explore/courses/${course.id}`}
              className="landing-course-card group rounded-3xl sm:rounded-[2rem] bg-[#FAFBFD] hover:bg-white border border-[#243B53]/12 hover:border-[#FFB543] shadow-2xs hover:shadow-xl hover:shadow-[#243B53]/[0.08] transition-all duration-300 overflow-hidden flex flex-col justify-between"
            >
              <div>
                {/* Course Thumbnail */}
                <div className="relative aspect-[16/10] overflow-hidden bg-[#FFF4DE]">
                  <Image
                    src={course.thumbnail}
                    alt={course.title}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    onError={(e) => {
                      const target = e.currentTarget
                      if (target.dataset.fallbackApplied) return
                      target.dataset.fallbackApplied = "true"
                      target.src = "/landing-hero-4.jpg"
                    }}
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#243B53]/55 via-transparent to-transparent" />

                  <div className="absolute top-3.5 left-3.5 flex items-center gap-1.5">
                    <span className="px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-md text-[10px] font-extrabold text-[#243B53] shadow-xs">
                      {course.subject}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-[#FFB543] text-white text-[10px] font-extrabold shadow-xs">
                      {course.level}
                    </span>
                  </div>

                  <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-white text-[11px] font-bold">
                    <span className="flex items-center gap-1">
                      {course.isFromApi ? (
                        <>
                          <Globe className="size-3.5 text-[#FFB543]" />
                          {course.instructionLanguage}
                        </>
                      ) : (
                        <>
                          <PlayCircle className="size-3.5 text-[#FFB543]" />
                          {course.lessonsCount} Lessons
                        </>
                      )}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="size-3.5 text-[#FFB543]" />
                      {course.durationHours}h Total
                    </span>
                  </div>
                </div>

                {/* Course Body */}
                <div className="p-5 sm:p-6 flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#627D98]">
                    <span className="truncate">{course.grade}</span>
                    {course.isFromApi ? (
                      <span className="px-2 py-0.5 rounded-full bg-[#F0F4F8] text-[#243B53] text-[10px] font-bold shrink-0">
                        {course.status}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-extrabold text-[#243B53] shrink-0">
                        <Star className="size-3.5 fill-[#FFB543] text-[#FFB543]" />
                        {course.rating.toFixed(1)}
                      </span>
                    )}
                  </div>

                  <h3 className="text-lg font-extrabold text-[#243B53] group-hover:text-[#D97706] transition-colors leading-snug">
                    {course.title}
                  </h3>

                  <p className="text-xs text-[#486581] leading-relaxed line-clamp-2">
                    {course.shortDescription}
                  </p>

                  {!course.isFromApi && (
                    <div className="flex items-center justify-between text-[11px] text-[#627D98] pt-1">
                      <span className="font-bold text-[#334E68] truncate">
                        By {course.instructorName}
                      </span>
                      <span className="flex items-center gap-1 shrink-0">
                        <Users className="size-3.5 text-[#0D9488]" />
                        {course.studentsEnrolled.toLocaleString()}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Card Footer */}
              <div className="px-5 sm:px-6 py-3.5 sm:py-4 bg-white/80 border-t border-[#243B53]/10 flex flex-wrap items-center justify-between gap-3">
                {course.isFromApi ? (
                  <span className="text-xs font-bold text-[#334E68] truncate">
                    By {course.instructorName}
                  </span>
                ) : (
                  <div className="flex items-baseline gap-2">
                    <span className="text-lg font-extrabold text-[#243B53]">
                      {course.priceEgp.toLocaleString()} EGP
                    </span>
                    {course.originalPriceEgp && (
                      <span className="text-xs font-semibold text-[#829AB1] line-through">
                        {course.originalPriceEgp.toLocaleString()}
                      </span>
                    )}
                  </div>
                )}

                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#D97706] group-hover:translate-x-0.5 transition-transform shrink-0">
                  <span>Course Details</span>
                  <ArrowRight className="size-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
