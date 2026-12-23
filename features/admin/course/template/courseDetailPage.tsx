"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import { useRouter } from "next/navigation"
import {
  ChevronLeft,
  Eye,
  Pencil,
  BookOpen,
  Clock,
  User,
  Globe,
  PlayCircle,
  CheckCircle2,
} from "lucide-react"
import { CourseOverviewTab } from "../components/detail/CourseOverviewTab"
import { CourseContentTab } from "../components/detail/CourseContentTab"
import { CourseStudentsTab } from "../components/detail/CourseStudentsTab"
import { CourseAnalyticsTab } from "../components/detail/CourseAnalyticsTab"
import { CourseActivityTab } from "../components/detail/CourseActivityTab"
import {
  useCourseDetail,
  useCourseAnalysis,
  useCourseLessons,
} from "../hooks/useCourses"
import LoadingSpinner from "@/components/shared/LoadingSpinner"
import GlobalError from "@/components/shared/globalerror"
import { AdminModal } from "@/components/shared/AdminModal"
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
  const [previewOpen, setPreviewOpen] = React.useState(false)

  const { data: rawCourse, isLoading, isError } = useCourseDetail(courseId)
  const { data: analysis } = useCourseAnalysis(courseId, 10)
  const { data: lessonsList = [] } = useCourseLessons(courseId)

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
      stats: {
        totalLessons: analysis?.totalLessons ?? lessonsList.length ?? 0,
        totalVideos: rawCourse.stats?.totalVideos ?? 0,
        estimatedDuration: rawCourse.estimatedDurationHours
          ? `${rawCourse.estimatedDurationHours}h`
          : "0h",
        totalStudents: analysis?.totalStudents ?? 0,
        completionRate:
          analysis?.completionRate !== undefined
            ? `${Math.round(analysis.completionRate)}%`
            : "0%",
      },
      exam: rawCourse.exam || null,
      students: rawCourse.students || [],
      activityHistory: (analysis?.lastActivity || []).map((a, idx) => ({
        id: a.id || `act-${idx}`,
        action: a.title || a.action || a.description || "Course update",
        date:
          a.timestamp || a.createdAt
            ? new Date(a.timestamp || a.createdAt || "").toLocaleDateString()
            : "—",
      })),
    } as CourseDetail
  }, [rawCourse, analysis, lessonsList])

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
      <main className="flex-1 p-4 sm:p-6 lg:p-8 flex flex-col gap-6 max-w-[1300px] w-full mx-auto pb-20">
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
              <div className="flex items-center gap-2 flex-wrap">
                {course.category && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#F59E0B]/20 text-[#FFD27D] border border-[#FFB543]/35">
                    <BookOpen className="size-3.5 text-[#FFB543]" />
                    {course.category}
                  </span>
                )}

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
                onClick={() => setPreviewOpen(true)}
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
            courseId={course.id}
            totalEnrolled={analysis?.totalStudents}
            avgCompletion={
              analysis?.averageProgressPercentage !== undefined
                ? `${Math.round(analysis.averageProgressPercentage)}%`
                : undefined
            }
          />
        )}
        {activeTab === "Analytics" && <CourseAnalyticsTab courseId={course.id} />}
        {activeTab === "Activity History" && (
          <CourseActivityTab activities={course.activityHistory} />
        )}
      </main>

      {/* Live Student-Facing Course Preview Modal */}
      <AdminModal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        maxWidth="max-w-2xl"
        icon={<Eye className="size-5" />}
        title={course.title}
        subtitle={`Led by ${course.instructor} · ${course.duration} · ${lessonsList.length} ${lessonsList.length === 1 ? "Lesson" : "Lessons"}`}
      >
        <div className="flex flex-col gap-5">
          {course.coverImageUrl && (
            <div className="relative w-full h-48 rounded-2xl overflow-hidden border border-zinc-200">
              <Image
                src={course.coverImageUrl}
                alt={course.title || "Course cover"}
                fill
                sizes="(max-width: 768px) 100vw, 672px"
                className="object-cover"
              />
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            {course.category && (
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-[#F59E0B] border border-amber-200/80">
                {course.category}
              </span>
            )}
            <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#243B53]/10 text-[#243B53]">
              {course.level}
            </span>
            <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-zinc-100 text-zinc-700 inline-flex items-center gap-1">
              <Globe className="size-3 text-[#F59E0B]" />
              {course.instructionLanguage || "English"}
            </span>
          </div>

          {course.description && (
            <div>
              <h4 className="text-xs font-bold text-[#243B53] uppercase tracking-wider mb-1.5">
                About This Course
              </h4>
              <p className="text-xs text-zinc-600 leading-relaxed whitespace-pre-line">
                {course.description}
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {course.targetAudience && (
              <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200/70">
                <span className="text-[11px] font-semibold text-zinc-400 block mb-0.5">
                  Target Audience
                </span>
                <span className="font-semibold text-[#243B53]">
                  {course.targetAudience}
                </span>
              </div>
            )}
            {course.prerequisites && (
              <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200/70">
                <span className="text-[11px] font-semibold text-zinc-400 block mb-0.5">
                  Prerequisites
                </span>
                <span className="font-semibold text-[#243B53]">
                  {course.prerequisites}
                </span>
              </div>
            )}
          </div>

          <div>
            <h4 className="text-xs font-bold text-[#243B53] uppercase tracking-wider mb-2.5">
              Curriculum Lessons ({lessonsList.length})
            </h4>
            {lessonsList.length === 0 ? (
              <div className="p-6 rounded-xl border border-dashed border-zinc-200 text-center text-xs text-zinc-400">
                No lessons added to this course yet.
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {lessonsList.map((lesson: any, idx: number) => (
                  <div
                    key={lesson.id || idx}
                    className="p-3 rounded-xl border border-zinc-200/80 bg-zinc-50/60 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <PlayCircle className="size-4 text-[#F59E0B] shrink-0" />
                      <span className="font-semibold text-[#243B53] truncate">
                        {idx + 1}. {lesson.title || lesson.name || "Lesson"}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] text-zinc-500 shrink-0">
                      <CheckCircle2 className="size-3 text-emerald-500" />
                      {lesson.duration || "Included"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </AdminModal>
    </div>
  )
}
