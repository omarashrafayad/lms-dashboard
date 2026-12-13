"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowLeft,
  ArrowRight,
  Star,
  Users,
  Clock,
  PlayCircle,
  FileText,
  FileCheck,
  CheckCircle2,
  BookOpen,
  GraduationCap,
} from "lucide-react"
import {
  PUBLIC_COURSES,
  getPublicCourseById,
  getPublicInstructorById,
} from "../data/publicCatalogData"
import { LandingNavbar } from "./LandingNavbar"
import { LandingFooter } from "./LandingFooter"
import { MagneticWrap } from "../motion/MagneticWrap"
import { gsap, useGSAP, registerGsapPlugins, EASE } from "../motion/gsapConfig"

interface PublicCourseDetailProps {
  courseId: string
}

export function PublicCourseDetail({ courseId }: PublicCourseDetailProps) {
  const containerRef = React.useRef<HTMLDivElement>(null)
  const course = getPublicCourseById(courseId) || PUBLIC_COURSES[0]
  const instructor = getPublicInstructorById(course.instructorId)

  useGSAP(
    () => {
      registerGsapPlugins()
      gsap.fromTo(
        ".course-detail-reveal",
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.08,
          ease: EASE.editorial,
          clearProps: "transform",
        }
      )
    },
    { scope: containerRef }
  )

  const getLessonIcon = (type: "video" | "quiz" | "pdf") => {
    if (type === "video") return <PlayCircle className="size-4 text-[#F59E0B]" />
    if (type === "quiz") return <FileCheck className="size-4 text-[#0D9488]" />
    return <FileText className="size-4 text-[#243B53]" />
  }

  return (
    <div
      ref={containerRef}
      className="min-h-screen flex flex-col bg-[#F7F9FC] text-[#243B53]"
    >
      <LandingNavbar />

      <main className="flex-1 pt-28 pb-20">
        <div className="max-w-7xl mx-auto px-6 flex flex-col gap-8">
          {/* Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/explore/courses"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-[#243B53]/12 hover:border-[#FFB543] text-xs font-bold text-[#243B53] transition-colors"
            >
              <ArrowLeft className="size-4" />
              <span>All Courses</span>
            </Link>
            <Link
              href="/"
              className="text-xs font-bold text-[#627D98] hover:text-[#243B53]"
            >
              Return to Landing Page
            </Link>
          </div>

          {/* Course Hero */}
          <section className="course-detail-reveal rounded-[2.25rem] bg-gradient-to-br from-[#FFF6E5] via-white to-[#EBF1F6] border border-[#FFB543]/45 p-6 sm:p-10 shadow-lg shadow-[#243B53]/[0.05] grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 flex flex-col gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-[#243B53] text-[#FFB543] text-xs font-extrabold">
                  {course.subject}
                </span>
                <span className="px-3 py-1 rounded-full bg-[#FFF4DE] text-[#B45309] border border-[#FFB543]/45 text-xs font-bold">
                  {course.level}
                </span>
                <span className="px-3 py-1 rounded-full bg-white border border-[#243B53]/12 text-[#334E68] text-xs font-bold">
                  {course.grade}
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-extrabold text-[#243B53] tracking-tight leading-tight">
                {course.title}
              </h1>

              <p className="text-sm text-[#486581] leading-relaxed">
                {course.fullDescription}
              </p>

              <div className="flex flex-wrap items-center gap-5 text-xs font-bold text-[#334E68] pt-1">
                <span className="flex items-center gap-1.5">
                  <Star className="size-4 fill-[#FFB543] text-[#FFB543]" />
                  {course.rating.toFixed(1)} Rating
                </span>
                <span className="flex items-center gap-1.5">
                  <Users className="size-4 text-[#0D9488]" />
                  {course.studentsEnrolled.toLocaleString()} Students
                </span>
                <span className="flex items-center gap-1.5">
                  <PlayCircle className="size-4 text-[#F59E0B]" />
                  {course.lessonsCount} Lessons
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="size-4 text-[#243B53]" />
                  {course.durationHours} Hours
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-3">
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold text-[#243B53]">
                    {course.priceEgp.toLocaleString()} EGP
                  </span>
                  {course.originalPriceEgp && (
                    <span className="text-sm font-semibold text-[#829AB1] line-through">
                      {course.originalPriceEgp.toLocaleString()} EGP
                    </span>
                  )}
                </div>

                <MagneticWrap strength={0.2}>
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#FFB543] to-[#F59E0B] hover:brightness-105 text-white font-extrabold text-xs shadow-md shadow-[#FFB543]/30 transition-all"
                  >
                    <span>Enroll &amp; Start Learning</span>
                    <ArrowRight className="size-4" />
                  </Link>
                </MagneticWrap>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-3xl overflow-hidden aspect-[4/3] border-2 border-white shadow-xl bg-[#FFF4DE]">
                <img
                  src={course.thumbnail}
                  alt={course.title}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </section>

          {/* Details Columns */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: What You Will Learn + Curriculum */}
            <div className="lg:col-span-8 flex flex-col gap-6">
              <section className="course-detail-reveal p-7 rounded-3xl bg-white border border-[#243B53]/12 shadow-2xs flex flex-col gap-4">
                <h2 className="text-xl font-extrabold text-[#243B53]">
                  What You Will Master
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {course.whatYouWillLearn.map((point) => (
                    <div
                      key={point}
                      className="p-3.5 rounded-2xl bg-[#FAFBFD] border border-[#243B53]/10 flex items-start gap-2.5 text-xs font-semibold text-[#243B53]"
                    >
                      <CheckCircle2 className="size-4 text-[#0D9488] shrink-0 mt-0.5" />
                      <span>{point}</span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="course-detail-reveal p-7 rounded-3xl bg-white border border-[#243B53]/12 shadow-2xs flex flex-col gap-5">
                <div className="flex items-center gap-2.5">
                  <span className="size-10 rounded-xl bg-[#FFF4DE] text-[#D97706] flex items-center justify-center">
                    <BookOpen className="size-5" />
                  </span>
                  <div>
                    <h2 className="text-xl font-extrabold text-[#243B53]">
                      Course Curriculum
                    </h2>
                    <p className="text-xs text-[#627D98]">
                      Structured units with HD videos, PDF sheets, and timed
                      quizzes
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-4">
                  {course.curriculum.map((unit) => (
                    <div
                      key={unit.unitTitle}
                      className="rounded-2xl border border-[#243B53]/12 overflow-hidden"
                    >
                      <div className="px-5 py-3.5 bg-[#F0F4F8] text-xs font-extrabold text-[#243B53]">
                        {unit.unitTitle}
                      </div>
                      <div className="divide-y divide-[#243B53]/10 bg-white">
                        {unit.lessons.map((lesson) => (
                          <div
                            key={lesson.title}
                            className="px-5 py-3.5 flex items-center justify-between gap-3 text-xs"
                          >
                            <div className="flex items-center gap-2.5 font-semibold text-[#243B53] min-w-0">
                              {getLessonIcon(lesson.type)}
                              <span className="truncate">{lesson.title}</span>
                            </div>
                            <span className="text-[11px] font-bold text-[#627D98] shrink-0">
                              {lesson.duration}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* Right: Instructor Card + Track Info */}
            <aside className="lg:col-span-4 flex flex-col gap-6">
              {instructor && (
                <div className="course-detail-reveal p-6 rounded-3xl bg-white border border-[#243B53]/12 shadow-2xs flex flex-col gap-4">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#627D98]">
                    Course Instructor
                  </span>
                  <div className="flex items-center gap-3.5">
                    <div className="size-14 rounded-2xl overflow-hidden border-2 border-[#FFB543] shrink-0">
                      <img
                        src={instructor.avatar}
                        alt={instructor.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-base font-extrabold text-[#243B53] truncate">
                        {instructor.name}
                      </h3>
                      <p className="text-xs text-[#627D98] truncate">
                        {instructor.title}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-[#486581] leading-relaxed">
                    {instructor.shortBio}
                  </p>
                  <Link
                    href={`/instructors/${instructor.id}`}
                    className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-[#F0F4F8] hover:bg-[#243B53] text-[#243B53] hover:text-white text-xs font-extrabold transition-colors"
                  >
                    <GraduationCap className="size-4" />
                    <span>View Instructor Profile</span>
                  </Link>
                </div>
              )}

              <div className="course-detail-reveal p-6 rounded-3xl bg-gradient-to-br from-[#243B53] to-[#2D4A68] text-white shadow-lg flex flex-col gap-4">
                <h3 className="text-base font-extrabold">
                  Academic Alignment
                </h3>
                <div className="flex flex-col gap-2.5 text-xs text-[#D9E2EC]">
                  <div className="flex justify-between">
                    <span>Stage</span>
                    <strong className="text-white">{course.stage}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Grade</span>
                    <strong className="text-white">{course.grade}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>System</span>
                    <strong className="text-[#FFB543]">
                      {course.educationSystem}
                    </strong>
                  </div>
                </div>
                <Link
                  href="/login"
                  className="mt-2 w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-[#FFB543] to-[#F59E0B] text-white text-xs font-extrabold shadow-sm"
                >
                  <span>Sign In to Enroll</span>
                  <ArrowRight className="size-4" />
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </main>

      <LandingFooter />
    </div>
  )
}
