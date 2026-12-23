"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  PlayCircle,
  FileText,
  BookOpen,
  GraduationCap,
  Globe,
  CheckCircle2,
  Download,
  Award,
  Layers,
  Users,
  Calendar,
} from "lucide-react"
import { LandingNavbar } from "./LandingNavbar"
import { LandingFooter } from "./LandingFooter"
import { MagneticWrap } from "../motion/MagneticWrap"
import { gsap, useGSAP, registerGsapPlugins, EASE } from "../motion/gsapConfig"
import {
  useLandingData,
  usePublicCourseDetail,
  usePublicCourseLessons,
} from "../hooks/useLandingData"
import type { LandingPageResponse } from "../types/landing.types"
import type { ApiCourse } from "@/features/admin/course/types/course.types"
import type {
  PublicCourseLesson,
  PublicCourseSettings,
} from "../api/landingApi"

interface PublicCourseDetailProps {
  courseId: string
  initialData?: LandingPageResponse | null
  initialCourse?: ApiCourse | null
  initialLessons?: PublicCourseLesson[] | null
}

function formatDuration(duration?: number | string | null): string {
  if (duration === null || duration === undefined || duration === "") {
    return "—"
  }
  if (typeof duration === "number") {
    return `${duration} min`
  }
  return duration
}

export function PublicCourseDetail({
  courseId,
  initialData,
  initialCourse,
  initialLessons,
}: PublicCourseDetailProps) {
  const containerRef = React.useRef<HTMLDivElement>(null)

  const { data: landingData } = useLandingData(initialData)
  const config = (landingData ?? initialData)?.config ?? null

  const {
    data: courseData,
    isLoading: isCourseLoading,
    isError: isCourseError,
  } = usePublicCourseDetail(courseId, initialCourse)

  const { data: lessonsData, isLoading: isLessonsLoading } =
    usePublicCourseLessons(courseId, initialLessons)

  const course = courseData ?? initialCourse ?? null

  const lessons = React.useMemo<PublicCourseLesson[]>(() => {
    const rawList =
      Array.isArray(lessonsData) && lessonsData.length > 0
        ? lessonsData
        : Array.isArray(initialLessons) && initialLessons.length > 0
        ? initialLessons
        : Array.isArray(course?.lessons)
        ? course.lessons.map((l) => ({
            id: l.id,
            name: l.title,
            lessonOrder: l.order,
            duration: l.duration,
            description: l.description,
            videoUrl: l.videoUrl,
            isOfflineAvailable: l.offlineAvailable,
          }))
        : []

    return [...rawList].sort(
      (a, b) => (a.lessonOrder ?? 0) - (b.lessonOrder ?? 0)
    )
  }, [lessonsData, initialLessons, course?.lessons])

  const videoLessonsCount = React.useMemo(
    () => lessons.filter((l) => Boolean(l.videoUrl)).length,
    [lessons]
  )

  const settings = (course?.settings ?? null) as PublicCourseSettings | null

  const formattedCreatedAt = React.useMemo(() => {
    if (!course?.createdAt) return null
    const d = new Date(course.createdAt)
    if (Number.isNaN(d.getTime())) return null
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
  }, [course?.createdAt])

  useGSAP(
    () => {
      if (isCourseLoading || !course) return
      registerGsapPlugins()
      gsap.fromTo(
        ".course-detail-reveal",
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.08,
          ease: EASE.editorial,
          clearProps: "transform",
        }
      )
    },
    { scope: containerRef, dependencies: [isCourseLoading, course?.id] }
  )

  const courseTitle = course?.name || course?.title || "Course Details"
  const courseInstructor = course?.leadInstructor || course?.instructor || "Instructor"
  const courseLevel = course?.difficultyLevel || course?.level || "All Levels"
  const courseLanguage = course?.instructionLanguage || "English"
  const courseDurationHours = course?.estimatedDurationHours ?? 0
  const courseCover =
    course?.coverImageUrl && course.coverImageUrl.trim()
      ? course.coverImageUrl.trim()
      : "/landing-hero-4.jpg"

  return (
    <div
      ref={containerRef}
      className="min-h-screen flex flex-col bg-[#F7F9FC] text-[#243B53]"
    >
      <LandingNavbar config={config} />

      <main className="flex-1 pt-24 pb-14 sm:pt-28 sm:pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col gap-6 sm:gap-8">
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

          {isCourseLoading && !course ? (
            <div className="flex flex-col gap-6 animate-pulse">
              <div className="h-80 rounded-[2.25rem] bg-white border border-[#243B53]/10" />
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-8 h-96 rounded-3xl bg-white border border-[#243B53]/10" />
                <div className="lg:col-span-4 h-72 rounded-3xl bg-white border border-[#243B53]/10" />
              </div>
            </div>
          ) : isCourseError || !course ? (
            <div className="p-14 rounded-[2rem] bg-white border border-[#243B53]/12 text-center flex flex-col items-center gap-4">
              <BookOpen className="size-10 text-[#FFB543]" />
              <h1 className="text-xl font-extrabold text-[#243B53]">
                Course Not Found
              </h1>
              <p className="text-xs text-[#627D98] max-w-md">
                We couldn&apos;t load the details for this course right now.
                Browse all available courses instead.
              </p>
              <Link
                href="/explore/courses"
                className="px-5 py-2.5 rounded-xl bg-[#243B53] text-white text-xs font-bold"
              >
                Browse All Courses
              </Link>
            </div>
          ) : (
            <>
              {/* Course Hero (100% Real Data from /api/v1/curriculum/courses/{courseId}) */}
              <section className="course-detail-reveal rounded-3xl sm:rounded-[2.25rem] bg-gradient-to-br from-[#FFF6E5] via-white to-[#EBF1F6] border border-[#FFB543]/45 p-5 sm:p-8 lg:p-10 shadow-lg shadow-[#243B53]/[0.05] grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
                <div className="lg:col-span-7 flex flex-col gap-4">
                  <div className="flex flex-wrap items-center gap-2">
                    {course.category && (
                      <span className="px-3 py-1 rounded-full bg-[#243B53] text-[#FFB543] text-xs font-extrabold">
                        {course.category}
                      </span>
                    )}
                    <span className="px-3 py-1 rounded-full bg-[#FFF4DE] text-[#B45309] border border-[#FFB543]/45 text-xs font-bold">
                      {courseLevel}
                    </span>
                    {course.status && (
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                          course.status.toLowerCase() === "published"
                            ? "bg-[#CCFBF1] text-[#0F766E] border-[#0D9488]/30"
                            : "bg-white text-[#486581] border-[#243B53]/15"
                        }`}
                      >
                        <span
                          className={`size-1.5 rounded-full ${
                            course.status.toLowerCase() === "published"
                              ? "bg-[#0D9488]"
                              : "bg-[#FFB543]"
                          }`}
                        />
                        {course.status}
                      </span>
                    )}
                  </div>

                  <h1 className="text-2xl sm:text-4xl font-extrabold text-[#243B53] tracking-tight leading-tight break-words">
                    {courseTitle}
                  </h1>

                  <p className="text-sm text-[#486581] leading-relaxed">
                    {course.description?.trim() || "No description provided."}
                  </p>

                  {/* Real Course Meta Strip */}
                  <div className="flex flex-wrap items-center gap-5 text-xs font-bold text-[#334E68] pt-1">
                    <span className="flex items-center gap-1.5">
                      <GraduationCap className="size-4 text-[#F59E0B]" />
                      {courseInstructor}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Globe className="size-4 text-[#0D9488]" />
                      {courseLanguage}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <PlayCircle className="size-4 text-[#F59E0B]" />
                      {lessons.length}{" "}
                      {lessons.length === 1 ? "Lesson" : "Lessons"}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="size-4 text-[#243B53]" />
                      {courseDurationHours} Hours
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-3">
                    <div className="w-full sm:w-auto">
                      <MagneticWrap strength={0.2}>
                        <Link
                          href="/login"
                          className="inline-flex w-full sm:w-auto items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#FFB543] to-[#F59E0B] hover:brightness-105 text-white font-extrabold text-xs shadow-md shadow-[#FFB543]/30 transition-all"
                        >
                          <span>Enroll &amp; Start Learning</span>
                          <ArrowRight className="size-4" />
                        </Link>
                      </MagneticWrap>
                    </div>
                    <Link
                      href="/explore/courses"
                      className="inline-flex w-full sm:w-auto items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-[#243B53] hover:bg-[#1D3145] text-white font-bold text-xs transition-colors"
                    >
                      <BookOpen className="size-4 text-[#FFB543]" />
                      <span>All Courses</span>
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-5">
                  <div className="relative rounded-3xl overflow-hidden aspect-[4/3] border-2 border-white shadow-xl bg-[#FFF4DE]">
                    <Image
                      src={courseCover}
                      alt={courseTitle}
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 45vw"
                      onError={(e) => {
                        const target = e.currentTarget
                        if (target.dataset.fallbackApplied) return
                        target.dataset.fallbackApplied = "true"
                        target.src = "/landing-hero-4.jpg"
                      }}
                      className="object-cover"
                    />
                  </div>
                </div>
              </section>

              {/* Details Columns (Exact Admin CourseOverviewTab + CourseContentTab Data) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left: Course Information, Specs & Real Lessons */}
                <div className="lg:col-span-8 flex flex-col gap-6">
                  {/* Card 1: Course Information & Specifications */}
                  <section className="course-detail-reveal p-5 sm:p-7 rounded-2xl sm:rounded-3xl bg-white border border-[#243B53]/12 shadow-2xs flex flex-col gap-5 sm:gap-6">
                    <div className="flex items-center gap-2.5">
                      <span className="size-10 rounded-xl bg-[#FFF4DE] text-[#D97706] flex items-center justify-center">
                        <Layers className="size-5" />
                      </span>
                      <div>
                        <h2 className="text-xl font-extrabold text-[#243B53]">
                          Course Information &amp; Specifications
                        </h2>
                        <p className="text-xs text-[#627D98]">
                          Live curriculum details synced directly from the LMS
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div className="p-4 rounded-2xl bg-[#FAFBFD] border border-[#243B53]/10 flex flex-col gap-1">
                        <span className="text-[10px] font-extrabold tracking-wider text-[#627D98] uppercase">
                          Course Name
                        </span>
                        <span className="font-bold text-[#243B53]">
                          {courseTitle}
                        </span>
                      </div>

                      <div className="p-4 rounded-2xl bg-[#FAFBFD] border border-[#243B53]/10 flex flex-col gap-1">
                        <span className="text-[10px] font-extrabold tracking-wider text-[#627D98] uppercase">
                          Category
                        </span>
                        <span className="font-bold text-[#243B53]">
                          {course.category || "—"}
                        </span>
                      </div>

                      <div className="p-4 rounded-2xl bg-[#FAFBFD] border border-[#243B53]/10 flex flex-col gap-1">
                        <span className="text-[10px] font-extrabold tracking-wider text-[#627D98] uppercase">
                          Difficulty Level
                        </span>
                        <span className="font-bold text-[#243B53]">
                          {courseLevel}
                        </span>
                      </div>

                      <div className="p-4 rounded-2xl bg-[#FAFBFD] border border-[#243B53]/10 flex flex-col gap-1">
                        <span className="text-[10px] font-extrabold tracking-wider text-[#627D98] uppercase">
                          Instruction Language
                        </span>
                        <span className="font-bold text-[#243B53]">
                          {courseLanguage}
                        </span>
                      </div>

                      <div className="p-4 rounded-2xl bg-[#FAFBFD] border border-[#243B53]/10 flex flex-col gap-1">
                        <span className="text-[10px] font-extrabold tracking-wider text-[#627D98] uppercase">
                          Target Audience
                        </span>
                        <span className="font-bold text-[#243B53]">
                          {course.targetAudience?.trim() || "Open to all learners"}
                        </span>
                      </div>

                      <div className="p-4 rounded-2xl bg-[#FAFBFD] border border-[#243B53]/10 flex flex-col gap-1">
                        <span className="text-[10px] font-extrabold tracking-wider text-[#627D98] uppercase">
                          Prerequisites
                        </span>
                        <span className="font-bold text-[#243B53]">
                          {course.prerequisites?.trim() || "None"}
                        </span>
                      </div>
                    </div>

                    {/* Real Course Settings (if returned by backend) */}
                    {settings && (
                      <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-[#243B53]/10">
                        {settings.certificateUponCompletion !== undefined && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFF4DE] text-[#B45309] text-xs font-bold">
                            <Award className="size-3.5" />
                            {settings.certificateUponCompletion
                              ? "Certificate Included"
                              : "No Certificate"}
                          </span>
                        )}
                        {settings.allowVideoDownload !== undefined && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#CCFBF1]/80 text-[#0F766E] text-xs font-bold">
                            <Download className="size-3.5" />
                            {settings.allowVideoDownload
                              ? "Offline Video Download"
                              : "Online Video Streaming"}
                          </span>
                        )}
                        {settings.allowPdfResourceDownload !== undefined && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EBF1F6] text-[#243B53] text-xs font-bold">
                            <FileText className="size-3.5" />
                            {settings.allowPdfResourceDownload
                              ? "Downloadable PDF Materials"
                              : "In-App Reading Materials"}
                          </span>
                        )}
                      </div>
                    )}
                  </section>

                  {/* Card 2: Real Course Lessons from /api/v1/curriculum/lessons/course/{courseId} */}
                  <section className="course-detail-reveal p-7 rounded-3xl bg-white border border-[#243B53]/12 shadow-2xs flex flex-col gap-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span className="size-10 rounded-xl bg-[#243B53] text-[#FFB543] flex items-center justify-center">
                          <BookOpen className="size-5" />
                        </span>
                        <div>
                          <h2 className="text-xl font-extrabold text-[#243B53]">
                            Course Content
                          </h2>
                          <p className="text-xs text-[#627D98]">
                            {lessons.length}{" "}
                            {lessons.length === 1 ? "lesson" : "lessons"}
                            {videoLessonsCount > 0
                              ? ` • ${videoLessonsCount} video ${
                                  videoLessonsCount === 1 ? "lesson" : "lessons"
                                }`
                              : ""}
                          </p>
                        </div>
                      </div>
                    </div>

                    {isLessonsLoading && lessons.length === 0 ? (
                      <div className="flex flex-col gap-3 animate-pulse">
                        {[0, 1, 2].map((i) => (
                          <div
                            key={i}
                            className="h-16 rounded-2xl bg-[#F7F9FC] border border-[#243B53]/10"
                          />
                        ))}
                      </div>
                    ) : lessons.length > 0 ? (
                      <div className="flex flex-col gap-3">
                        {lessons.map((lesson, idx) => {
                          const hasVideo = Boolean(lesson.videoUrl)
                          const lessonTitle =
                            lesson.name?.trim() ||
                            lesson.title?.trim() ||
                            `Lesson ${idx + 1}`

                          return (
                            <div
                              key={lesson.id}
                              className="p-4 rounded-2xl bg-[#FAFBFD] border border-[#243B53]/10 hover:border-[#FFB543]/60 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                            >
                              <div className="flex items-start gap-3.5 min-w-0">
                                <div className="size-8 rounded-xl bg-white border border-[#243B53]/15 text-[#243B53] font-extrabold text-xs flex items-center justify-center shrink-0">
                                  {lesson.lessonOrder ?? idx + 1}
                                </div>
                                <div className="size-9 rounded-xl bg-[#FFF4DE] text-[#D97706] flex items-center justify-center shrink-0">
                                  {hasVideo ? (
                                    <PlayCircle className="size-4" />
                                  ) : (
                                    <FileText className="size-4" />
                                  )}
                                </div>
                                <div className="flex flex-col gap-0.5 min-w-0">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-xs sm:text-sm font-extrabold text-[#243B53]">
                                      {lessonTitle}
                                    </span>
                                    {hasVideo && (
                                      <span className="px-2 py-0.5 rounded-full bg-[#CCFBF1] text-[#0F766E] text-[10px] font-bold">
                                        Video
                                      </span>
                                    )}
                                    {lesson.accessType && (
                                      <span className="px-2 py-0.5 rounded-full bg-[#EBF1F6] text-[#243B53] text-[10px] font-bold">
                                        {lesson.accessType}
                                      </span>
                                    )}
                                  </div>
                                  {lesson.description && (
                                    <p className="text-xs text-[#627D98] line-clamp-2">
                                      {lesson.description}
                                    </p>
                                  )}
                                </div>
                              </div>

                              <div className="flex items-center gap-2 shrink-0 sm:pl-3">
                                {lesson.isOfflineAvailable && (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-[#243B53]/12 text-[10px] font-bold text-[#486581]">
                                    <CheckCircle2 className="size-3 text-[#0D9488]" />
                                    Offline
                                  </span>
                                )}
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-[#243B53]/12 text-[11px] font-bold text-[#243B53]">
                                  <Clock className="size-3 text-[#F59E0B]" />
                                  {formatDuration(lesson.duration)}
                                </span>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    ) : (
                      <div className="p-8 rounded-2xl bg-[#FAFBFD] border border-dashed border-[#243B53]/18 text-center flex flex-col items-center gap-2">
                        <FileText className="size-7 text-[#829AB1]" />
                        <p className="text-sm font-bold text-[#243B53]">
                          No lessons published yet
                        </p>
                        <p className="text-xs text-[#627D98] max-w-sm">
                          Lessons for this course will appear here automatically
                          as soon as they are added by the instructor.
                        </p>
                      </div>
                    )}
                  </section>
                </div>

                {/* Right Sidebar: Lead Instructor + Course Summary */}
                <aside className="lg:col-span-4 flex flex-col gap-6">
                  <div className="course-detail-reveal p-6 rounded-3xl bg-white border border-[#243B53]/12 shadow-2xs flex flex-col gap-4">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#627D98]">
                      Lead Instructor
                    </span>
                    <div className="flex items-center gap-3.5">
                      <div className="size-13 rounded-2xl bg-[#FFF4DE] border border-[#FFB543]/50 text-[#D97706] flex items-center justify-center shrink-0">
                        <GraduationCap className="size-6" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-base font-extrabold text-[#243B53] truncate">
                          {courseInstructor}
                        </h3>
                        <p className="text-xs text-[#627D98] truncate">
                          {course.category || "Subject Specialist"}
                        </p>
                      </div>
                    </div>
                    <Link
                      href="/instructors"
                      className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-[#F0F4F8] hover:bg-[#243B53] text-[#243B53] hover:text-white text-xs font-extrabold transition-colors"
                    >
                      <Users className="size-4" />
                      <span>Browse All Instructors</span>
                    </Link>
                  </div>

                  <div className="course-detail-reveal p-6 rounded-3xl bg-gradient-to-br from-[#243B53] to-[#2D4A68] text-white shadow-lg flex flex-col gap-4">
                    <h3 className="text-base font-extrabold">Course Summary</h3>
                    <div className="flex flex-col gap-2.5 text-xs text-[#D9E2EC]">
                      <div className="flex justify-between gap-2">
                        <span>Total Lessons</span>
                        <strong className="text-white">{lessons.length}</strong>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span>Video Lessons</span>
                        <strong className="text-white">
                          {videoLessonsCount}
                        </strong>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span>Estimated Duration</span>
                        <strong className="text-[#FFB543]">
                          {courseDurationHours} Hours
                        </strong>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span>Level</span>
                        <strong className="text-white text-right">
                          {courseLevel}
                        </strong>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span>Language</span>
                        <strong className="text-white text-right">
                          {courseLanguage}
                        </strong>
                      </div>
                      {formattedCreatedAt && (
                        <div className="flex justify-between gap-2">
                          <span className="flex items-center gap-1">
                            <Calendar className="size-3.5 text-[#FFB543]" />
                            Created
                          </span>
                          <strong className="text-white text-right">
                            {formattedCreatedAt}
                          </strong>
                        </div>
                      )}
                    </div>
                    <Link
                      href="/login"
                      className="mt-2 w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-[#FFB543] to-[#F59E0B] hover:brightness-105 text-white text-xs font-extrabold shadow-sm transition-all"
                    >
                      <span>Sign In to Enroll</span>
                      <ArrowRight className="size-4" />
                    </Link>
                  </div>
                </aside>
              </div>
            </>
          )}
        </div>
      </main>

      <LandingFooter config={config} />
    </div>
  )
}
