"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowLeft,
  BookOpen,
  Award,
  BarChart3,
  FileCheck,
  Calendar,
  CheckCircle2,
  User,
  ArrowRight,
  Loader2,
  AlertCircle,
} from "lucide-react"
import {
  useParentChildDetails,
  useParentChildExams,
} from "../hooks/useParentPortal"
import { useParentPortalStore } from "../stores/useParentPortalStore"

interface ParentChildDetailViewProps {
  childId: string
}

function formatDate(iso?: string | null) {
  if (!iso) return "—"
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
  } catch {
    return iso
  }
}

export function ParentChildDetailView({ childId }: ParentChildDetailViewProps) {
  const setSelectedChildId = useParentPortalStore((s) => s.setSelectedChildId)

  React.useEffect(() => {
    if (childId) setSelectedChildId(childId)
  }, [childId, setSelectedChildId])

  const {
    data: details,
    isLoading,
    isError,
    refetch,
  } = useParentChildDetails(childId)

  const { data: exams } = useParentChildExams(childId)

  const getStatusBadge = (label?: string | null, pct?: number) => {
    const normalized = (label || "").toLowerCase()
    if (normalized.includes("excellent") || (pct !== undefined && pct >= 90)) {
      return "bg-emerald-100 text-emerald-700 border-emerald-200/70"
    }
    if (normalized.includes("very good") || (pct !== undefined && pct >= 80)) {
      return "bg-blue-100 text-blue-700 border-blue-200/70"
    }
    if (normalized.includes("good") || (pct !== undefined && pct >= 65)) {
      return "bg-amber-100 text-amber-800 border-amber-200/70"
    }
    return "bg-rose-100 text-rose-700 border-rose-200/70"
  }

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="h-44 rounded-3xl bg-zinc-200/70 animate-pulse" />
        <div className="p-12 rounded-3xl bg-white border border-zinc-200/80 flex items-center justify-center gap-2 text-xs font-semibold text-zinc-500">
          <Loader2 className="size-5 animate-spin text-brand-orange" />
          <span>Loading child profile...</span>
        </div>
      </div>
    )
  }

  if (isError || !details?.child) {
    return (
      <div className="p-12 rounded-3xl bg-white border border-rose-200 text-center flex flex-col items-center gap-3 shadow-2xs">
        <AlertCircle className="size-10 text-rose-500" />
        <h3 className="text-base font-bold text-zinc-900">
          Unable to load child details
        </h3>
        <button
          type="button"
          onClick={() => refetch()}
          className="px-5 py-2.5 rounded-xl bg-brand-orange text-white font-bold text-xs cursor-pointer"
        >
          Retry
        </button>
      </div>
    )
  }

  const child = details.child
  const subjects = details.subjects ?? []
  const examResults = exams?.previousResults ?? []
  const upcomingExams = exams?.upcomingExams ?? []
  const displayName = child.fullName || child.userName || "Student"
  const overallAvg =
    details.overallAveragePercent !== null &&
    details.overallAveragePercent !== undefined
      ? `${Number(details.overallAveragePercent).toFixed(1)}%`
      : "—"

  return (
    <div className="flex flex-col gap-7">
      {/* Back Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/parent/children"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-zinc-200/80 hover:border-brand-orange text-xs font-bold text-zinc-700 transition-colors"
        >
          <ArrowLeft className="size-4" />
          <span>Back to My Children</span>
        </Link>

        <div className="flex items-center gap-2">
          <Link
            href="/parent/performance"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-orange hover:brightness-105 text-white text-xs font-bold shadow-sm transition-all"
          >
            <BarChart3 className="size-4" />
            <span>Academic Performance</span>
          </Link>
          <Link
            href="/parent/exams"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold transition-all"
          >
            <FileCheck className="size-4" />
            <span>Exam Results</span>
          </Link>
        </div>
      </div>

      {/* Child Profile Hero Header */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-zinc-900 via-zinc-900 to-amber-950 p-6 md:p-8 text-white shadow-lg">
        <div className="absolute -right-14 -top-14 size-64 rounded-full bg-brand-orange/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="size-20 rounded-2xl overflow-hidden border-2 border-brand-orange shadow-md shrink-0 bg-zinc-800 flex items-center justify-center">
              {child.profilePhotoUrl ? (
                <img
                  src={child.profilePhotoUrl}
                  alt={displayName}
                  className="size-full object-cover"
                />
              ) : (
                <User className="size-8 text-brand-orange" />
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-2">
                {child.studentCode && (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-brand-orange/20 text-[#FFB543] border border-brand-orange/30">
                    {child.studentCode}
                  </span>
                )}
                {child.academicStage && (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/10 text-zinc-200 border border-white/10">
                    {child.academicStage}
                  </span>
                )}
                {details.performanceLabel && (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                    {details.performanceLabel}
                  </span>
                )}
              </div>

              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                {displayName}
              </h1>

              <p className="text-xs text-zinc-300">
                {[child.grade, child.educationSystem, child.email]
                  .filter(Boolean)
                  .join(" • ") || "Enrolled Student"}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:min-w-[300px]">
            <div className="p-3.5 rounded-2xl bg-white/10 border border-white/10 text-center">
              <span className="text-xl font-extrabold text-amber-300 block">
                {overallAvg}
              </span>
              <span className="text-[10px] text-zinc-300 font-semibold">
                Overall Avg
              </span>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/10 border border-white/10 text-center">
              <span className="text-xl font-extrabold text-white block">
                {subjects.length}
              </span>
              <span className="text-[10px] text-zinc-300 font-semibold">
                Subjects
              </span>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/10 border border-white/10 text-center">
              <span className="text-xl font-extrabold text-emerald-300 block">
                {examResults.length}
              </span>
              <span className="text-[10px] text-zinc-300 font-semibold">
                Completed Exams
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Subject Grades Grid */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center gap-2.5">
          <span className="p-2 rounded-xl bg-amber-50 text-brand-orange border border-amber-200/60">
            <BookOpen className="size-4" />
          </span>
          <div>
            <h2 className="text-base font-extrabold text-zinc-900">
              Subject Grades &amp; Standing
            </h2>
            <p className="text-xs text-zinc-500">
              Current term grades across all {subjects.length} enrolled subjects
            </p>
          </div>
        </div>

        {subjects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {subjects.map((subject) => {
              const score = subject.score ?? 0
              const maxScore = subject.maxScore || 100
              const pct =
                subject.score !== null && subject.score !== undefined
                  ? Math.min(100, Math.round((score / maxScore) * 100))
                  : 0
              return (
                <div
                  key={subject.subjectId}
                  className="p-5 rounded-3xl bg-white border border-zinc-200/80 hover:border-brand-orange shadow-2xs transition-all flex flex-col gap-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <h3 className="text-sm font-extrabold text-zinc-900 truncate">
                        {subject.subjectName || "Subject"}
                      </h3>
                      <span className="text-[11px] text-zinc-500">
                        {subject.completedExamsCount} exam(s) completed
                      </span>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${getStatusBadge(
                        subject.performanceLabel,
                        pct
                      )}`}
                    >
                      {subject.performanceLabel || `${pct}%`}
                    </span>
                  </div>

                  <div className="flex items-end justify-between">
                    <div>
                      <span className="text-2xl font-extrabold text-zinc-900">
                        {subject.score !== null && subject.score !== undefined
                          ? subject.score
                          : "—"}
                      </span>
                      <span className="text-xs font-semibold text-zinc-400">
                        {" "}
                        / {maxScore}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-zinc-500">
                      {pct}%
                    </span>
                  </div>

                  <div className="w-full h-2 rounded-full bg-zinc-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        pct >= 90
                          ? "bg-emerald-500"
                          : pct >= 75
                          ? "bg-brand-orange"
                          : "bg-rose-500"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="p-10 rounded-3xl bg-white border border-dashed border-zinc-200 text-center text-xs text-zinc-500">
            No subject grades recorded for this student yet.
          </div>
        )}
      </section>

      {/* Bottom Two Columns: Recent Exam Results & Upcoming Exams */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="p-6 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200/60">
                <Award className="size-4" />
              </span>
              <div>
                <h3 className="text-base font-extrabold text-zinc-900">
                  Completed Exam Results
                </h3>
                <p className="text-[11px] text-zinc-500">
                  Click any card to view full exam breakdown
                </p>
              </div>
            </div>
            <Link
              href="/parent/exams"
              className="text-xs font-bold text-brand-orange hover:underline"
            >
              All Exams
            </Link>
          </div>

          {examResults.length > 0 ? (
            <div className="flex flex-col gap-3">
              {examResults.slice(0, 5).map((res) => (
                <Link
                  key={res.attemptId || res.examId}
                  href={`/parent/exams/${res.examId}?studentId=${child.studentId}`}
                  className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/70 hover:border-brand-orange transition-all flex items-center justify-between gap-3 group"
                >
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="text-[11px] font-bold text-brand-orange truncate">
                      {res.subjectName || res.subjects?.join(", ") || "Exam"} •{" "}
                      {formatDate(res.completedAt)}
                    </span>
                    <h4 className="text-sm font-extrabold text-zinc-900 truncate group-hover:text-brand-orange transition-colors">
                      {res.title || "Exam Result"}
                    </h4>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <div className="text-right">
                      <span className="text-sm font-extrabold text-zinc-900 block">
                        {Math.round(res.percentage)}%
                      </span>
                      <span className="text-[10px] text-zinc-500">
                        {res.earnedPoints}/{res.totalPoints}
                      </span>
                    </div>
                    <ArrowRight className="size-4 text-zinc-400 group-hover:text-brand-orange" />
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="p-8 rounded-2xl bg-zinc-50 border border-dashed border-zinc-200 text-center text-xs text-zinc-500">
              No completed exam results yet.
            </div>
          )}
        </section>

        <section className="p-6 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col gap-4">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-amber-50 text-brand-orange border border-amber-200/60">
              <Calendar className="size-4" />
            </span>
            <div>
              <h3 className="text-base font-extrabold text-zinc-900">
                Upcoming Schedule
              </h3>
              <p className="text-[11px] text-zinc-500">
                Next scheduled assessments
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            {upcomingExams.length > 0 ? (
              upcomingExams.slice(0, 5).map((ex) => (
                <div
                  key={ex.id}
                  className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/70 flex items-center justify-between gap-3"
                >
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="text-[11px] font-bold text-amber-700 truncate">
                      {ex.subjectName || ex.subjects?.join(", ") || "Exam"} •{" "}
                      {formatDate(ex.startsAt)}
                    </span>
                    <h4 className="text-sm font-extrabold text-zinc-900 truncate">
                      {ex.title || "Upcoming Exam"}
                    </h4>
                  </div>
                  <span className="px-2.5 py-1 rounded-xl bg-white border border-zinc-200 text-[11px] font-bold text-zinc-700 shrink-0">
                    {ex.durationMinutes}m
                  </span>
                </div>
              ))
            ) : (
              <div className="p-8 rounded-2xl bg-zinc-50 border border-dashed border-zinc-200 text-center text-xs text-zinc-500">
                <CheckCircle2 className="size-6 text-emerald-500 mx-auto mb-2" />
                No upcoming exams scheduled right now!
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
