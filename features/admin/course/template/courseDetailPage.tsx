"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ChevronLeft, Eye, Pencil, BookOpen, Clock, User } from "lucide-react"
import { CourseOverviewTab } from "../components/detail/CourseOverviewTab"
import { CourseContentTab } from "../components/detail/CourseContentTab"
import { CourseStudentsTab } from "../components/detail/CourseStudentsTab"
import { CourseAnalyticsTab } from "../components/detail/CourseAnalyticsTab"
import { CourseActivityTab } from "../components/detail/CourseActivityTab"
import { useCourseDetail } from "../hooks/useCourses"
import { toast } from "sonner"
import LoadingSpinner from "@/components/shared/LoadingSpinner"
import GlobalError from "@/components/shared/globalerror"
import { CourseDetail, CourseLevel } from "../types/course.types"
import { cn } from "@/lib/utils"

export type CourseDetailTab =
  | "Overview"
  | "Course Content"
  | "Course Exam"
  | "Students"
  | "Analytics"
  | "Activity History"

export interface CourseDetailPageProps {
  courseId: string
}

export default function CourseDetailPage({ courseId }: CourseDetailPageProps) {
  const router = useRouter()
  const [activeTab, setActiveTab] = React.useState<CourseDetailTab>("Overview")
  const { data: rawCourse, isLoading, isError } = useCourseDetail(courseId)

  const course: CourseDetail | null = React.useMemo(() => {
    if (!rawCourse) return null
    return {
      ...rawCourse,
      title: rawCourse.name || rawCourse.title || "Course Details",
      instructor: rawCourse.leadInstructor || rawCourse.instructor || "Instructor",
      level: (rawCourse.difficultyLevel || rawCourse.level || "Beginner") as CourseLevel,
      duration: rawCourse.estimatedDurationHours
        ? `${rawCourse.estimatedDurationHours} Hours`
        : rawCourse.duration || "—",
      lessons: rawCourse.lessons || [],
      stats: rawCourse.stats || {
        totalLessons: rawCourse.lessons?.length || 0,
        totalVideos: 0,
        estimatedDuration: rawCourse.estimatedDurationHours
          ? `${rawCourse.estimatedDurationHours}h`
          : "0h",
        totalStudents: 0,
        completionRate: "0%",
      },
      exam: rawCourse.exam || null,
      students: rawCourse.students || [],
      analytics: rawCourse.analytics || {
        completionRate: "0%",
        avgWatchTime: "0m",
        activeLearners: 0,
        lessonEngagement: [],
      },
      activityHistory: rawCourse.activityHistory || [],
    } as CourseDetail
  }, [rawCourse])

  if (isLoading) {
    return (
      <div className="flex-1 p-12 flex items-center justify-center min-h-[400px]">
        <LoadingSpinner title="Loading course details..." />
      </div>
    )
  }

  if (isError || !course) {
    return (
      <div className="flex-1 p-12 flex items-center justify-center min-h-[400px]">
        <GlobalError />
      </div>
    )
  }

  const tabs: CourseDetailTab[] = [
    "Overview",
    "Course Content",
    "Students",
    "Analytics",
    "Activity History",
  ]

  return (
    <div className="flex flex-col min-h-full">
      <main className="flex-1 p-6 md:p-8 flex flex-col gap-6 max-w-[1300px] w-full mx-auto pb-20">
        {/* Back Link */}
        <div>
          <Link
            href="/courses"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#243B53]/75 hover:text-[#243B53] transition-colors cursor-pointer"
          >
            <ChevronLeft className="size-4" />
            <span>Back to Courses</span>
          </Link>
        </div>

        {/* Navy + Orange Course Hero Banner */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#243B53] via-[#2B4662] to-[#1E3A54] text-white p-6 md:p-8 shadow-md border border-[#243B53]/20">
          <div className="pointer-events-none absolute -top-24 -right-20 size-72 rounded-full bg-[#FFB543]/22 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-1/4 size-64 rounded-full bg-[#F59E0B]/14 blur-3xl" />

          <div className="relative z-10 flex flex-wrap items-start justify-between gap-5">
            <div className="flex flex-col gap-3">
              {/* Badges row */}
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#F59E0B]/20 text-[#FFD27D] border border-[#FFB543]/35">
                  <BookOpen className="size-3.5 text-[#FFB543]" />
                  {course.category}
                </span>

                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-white/12 text-white border border-white/15">
                  {course.level}
                </span>

                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-400/15 text-emerald-200 border border-emerald-400/30">
                  <span className="size-1.5 rounded-full bg-emerald-400" />
                  {course.status}
                </span>
              </div>

              <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
                {course.title}
              </h1>

              {/* Quick Meta */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-200/85">
                <span className="inline-flex items-center gap-1.5">
                  <User className="size-3.5 text-[#FFB543]" />
                  Instructor: <strong className="text-white">{course.instructor}</strong>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="size-3.5 text-[#FFB543]" />
                  Duration: <strong className="text-white">{course.duration}</strong>
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => toast.info("Opening Course Preview...")}
                className="h-10 px-4 rounded-xl border border-white/20 bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Eye className="size-3.5 text-[#FFB543]" />
                <span>Preview</span>
              </button>

              <button
                type="button"
                onClick={() => router.push(`/courses/${course.id}/edit`)}
                className="h-10 px-5 rounded-xl bg-gradient-to-r from-[#FFB543] to-[#F59E0B] hover:brightness-105 text-xs font-bold text-[#1E3348] shadow-sm transition-all flex items-center gap-1.5 cursor-pointer active:scale-[0.98]"
              >
                <Pencil className="size-3.5" />
                <span>Edit Course</span>
              </button>
            </div>
          </div>
        </section>

        {/* Modern Pill Navigation Tabs (Navy + Orange) */}
        <nav className="bg-white rounded-2xl border border-zinc-200/80 p-1.5 shadow-2xs flex items-center gap-1.5 overflow-x-auto">
          {tabs.map((tab) => {
            const isActive = activeTab === tab

            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={cn(
                  "px-4 py-2.5 rounded-xl text-xs whitespace-nowrap cursor-pointer transition-all font-semibold",
                  isActive
                    ? "bg-[#243B53] text-white shadow-xs"
                    : "text-zinc-600 hover:bg-zinc-100 hover:text-[#243B53]"
                )}
              >
                {tab}
              </button>
            )
          })}
        </nav>

        {/* Tab Contents */}
        {activeTab === "Overview" && <CourseOverviewTab course={course} />}
        {activeTab === "Course Content" && (
          <CourseContentTab initialLessons={course.lessons || []} courseId={course.id} />
        )}
        {activeTab === "Students" && (
          <CourseStudentsTab
            students={course.students || []}
            totalEnrolled={course.stats?.totalStudents || 0}
            avgCompletion={course.stats?.completionRate || "0%"}
          />
        )}
        {activeTab === "Analytics" && (
          <CourseAnalyticsTab analytics={course.analytics} />
        )}
        {activeTab === "Activity History" && (
          <CourseActivityTab activities={course.activityHistory} />
        )}
      </main>
    </div>
  )
}
