"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowLeft,
  ArrowRight,
  Search,
  Star,
  Users,
  Clock,
  PlayCircle,
  BookOpen,
} from "lucide-react"
import { PUBLIC_COURSES } from "../data/publicCatalogData"
import { LandingNavbar } from "./LandingNavbar"
import { LandingFooter } from "./LandingFooter"
import { gsap, useGSAP, registerGsapPlugins, EASE } from "../motion/gsapConfig"

export function PublicCoursesDirectory() {
  const containerRef = React.useRef<HTMLDivElement>(null)
  const [search, setSearch] = React.useState("")
  const [selectedSubject, setSelectedSubject] = React.useState("All")

  const subjects = React.useMemo(() => {
    const unique = Array.from(new Set(PUBLIC_COURSES.map((c) => c.subject)))
    return ["All", ...unique]
  }, [])

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase()
    return PUBLIC_COURSES.filter((course) => {
      const matchSubject =
        selectedSubject === "All" || course.subject === selectedSubject
      const matchQuery =
        !q ||
        course.title.toLowerCase().includes(q) ||
        course.subject.toLowerCase().includes(q) ||
        course.grade.toLowerCase().includes(q) ||
        course.instructorName.toLowerCase().includes(q)
      return matchSubject && matchQuery
    })
  }, [search, selectedSubject])

  useGSAP(
    () => {
      registerGsapPlugins()
      gsap.fromTo(
        ".dir-course-card",
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          stagger: 0.06,
          ease: EASE.editorial,
          clearProps: "transform",
        }
      )
    },
    { scope: containerRef, dependencies: [selectedSubject, search] }
  )

  return (
    <div
      ref={containerRef}
      className="min-h-screen flex flex-col bg-[#F7F9FC] text-[#243B53]"
    >
      <LandingNavbar />

      <main className="flex-1 pt-28 pb-20">
        <div className="max-w-7xl mx-auto px-6 flex flex-col gap-10">
          {/* Header */}
          <div className="flex flex-col gap-5">
            <Link
              href="/#courses"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-[#243B53]/12 hover:border-[#FFB543] text-xs font-bold text-[#243B53] self-start transition-colors"
            >
              <ArrowLeft className="size-4" />
              <span>Back to Home</span>
            </Link>

            <div className="p-8 sm:p-10 rounded-[2rem] bg-gradient-to-br from-[#FFF6E5] via-white to-[#EBF1F6] border border-[#FFB543]/40 shadow-sm flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="flex flex-col gap-3 max-w-2xl">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#243B53] text-white text-xs font-bold self-start">
                  <BookOpen className="size-3.5 text-[#FFB543]" />
                  <span>Full Course Catalog ({PUBLIC_COURSES.length})</span>
                </span>
                <h1 className="text-3xl sm:text-4xl font-extrabold text-[#243B53] tracking-tight">
                  Explore All Curriculum Courses
                </h1>
                <p className="text-sm text-[#486581] leading-relaxed">
                  Browse structured courses across Secondary and Preparatory
                  tracks—complete with HD video lessons, PDF books, and timed
                  online exams.
                </p>
              </div>

              <div className="relative w-full lg:w-80">
                <Search className="size-4 text-[#627D98] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search course, grade, or teacher..."
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white border border-[#243B53]/15 text-xs font-medium text-[#243B53] placeholder:text-[#829AB1] focus:outline-none focus:border-[#FFB543] focus:ring-2 focus:ring-[#FFB543]/20"
                />
              </div>
            </div>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {subjects.map((subj) => (
              <button
                key={subj}
                type="button"
                onClick={() => setSelectedSubject(subj)}
                className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  selectedSubject === subj
                    ? "bg-[#243B53] text-white border-[#243B53] shadow-sm"
                    : "bg-white text-[#486581] border-[#243B53]/12 hover:border-[#FFB543] hover:text-[#243B53]"
                }`}
              >
                {subj}
              </button>
            ))}
          </div>

          {/* Courses Grid */}
          {filtered.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((course) => (
                <Link
                  key={course.id}
                  href={`/explore/courses/${course.id}`}
                  className="dir-course-card group rounded-[2rem] bg-white border border-[#243B53]/12 hover:border-[#FFB543] shadow-2xs hover:shadow-xl hover:shadow-[#243B53]/[0.08] transition-all overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-[16/10] overflow-hidden bg-[#FFF4DE]">
                      <img
                        src={course.thumbnail}
                        alt={course.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#243B53]/55 via-transparent to-transparent" />
                      <div className="absolute top-3.5 left-3.5 flex items-center gap-1.5">
                        <span className="px-2.5 py-1 rounded-full bg-white/95 text-[10px] font-extrabold text-[#243B53]">
                          {course.subject}
                        </span>
                        <span className="px-2.5 py-1 rounded-full bg-[#FFB543] text-white text-[10px] font-extrabold">
                          {course.level}
                        </span>
                      </div>
                      <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-white text-[11px] font-bold">
                        <span className="flex items-center gap-1">
                          <PlayCircle className="size-3.5 text-[#FFB543]" />
                          {course.lessonsCount} Lessons
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="size-3.5 text-[#FFB543]" />
                          {course.durationHours}h
                        </span>
                      </div>
                    </div>

                    <div className="p-6 flex flex-col gap-2.5">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-[#627D98]">
                        <span className="truncate">{course.grade}</span>
                        <span className="inline-flex items-center gap-1 font-extrabold text-[#243B53]">
                          <Star className="size-3.5 fill-[#FFB543] text-[#FFB543]" />
                          {course.rating.toFixed(1)}
                        </span>
                      </div>
                      <h2 className="text-lg font-extrabold text-[#243B53] group-hover:text-[#D97706] transition-colors leading-snug">
                        {course.title}
                      </h2>
                      <p className="text-xs text-[#486581] leading-relaxed line-clamp-2">
                        {course.shortDescription}
                      </p>
                      <div className="flex items-center justify-between text-[11px] text-[#627D98] pt-1">
                        <span className="font-bold text-[#334E68]">
                          By {course.instructorName}
                        </span>
                        <span className="flex items-center gap-1">
                          <Users className="size-3.5 text-[#0D9488]" />
                          {course.studentsEnrolled.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="px-6 py-4 bg-[#FAFBFD] border-t border-[#243B53]/10 flex items-center justify-between">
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
                    <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#D97706]">
                      <span>Details</span>
                      <ArrowRight className="size-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="p-12 rounded-3xl bg-white border border-dashed border-[#243B53]/20 text-center text-sm text-[#486581]">
              No courses matched your search criteria.
            </div>
          )}
        </div>
      </main>

      <LandingFooter />
    </div>
  )
}
