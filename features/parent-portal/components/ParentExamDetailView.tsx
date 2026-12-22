"use client"

import * as React from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import {
  ArrowLeft,
  Award,
  Calendar,
  Clock,
  User,
  CheckCircle2,
  XCircle,
  BarChart3,
  Loader2,
  AlertCircle,
} from "lucide-react"
import {
  useParentChildExamDetail,
  useParentChildren,
} from "../hooks/useParentPortal"
import { useParentPortalStore } from "../stores/useParentPortalStore"

interface ParentExamDetailViewProps {
  examId: string
}

export function ParentExamDetailView({ examId }: ParentExamDetailViewProps) {
  const searchParams = useSearchParams()
  const queryStudentId = searchParams.get("studentId")
  const selectedChildId = useParentPortalStore((s) => s.selectedChildId)
  const { data: children = [] } = useParentChildren()

  const activeStudentId =
    queryStudentId || selectedChildId || children[0]?.studentId || null
  const child = children.find((c) => c.studentId === activeStudentId)

  const {
    data: result,
    isLoading,
    isError,
    refetch,
  } = useParentChildExamDetail(activeStudentId, examId)

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="h-44 rounded-3xl bg-zinc-200/70 animate-pulse" />
        <div className="p-12 rounded-3xl bg-white border border-zinc-200/80 flex items-center justify-center gap-2 text-xs font-semibold text-zinc-500">
          <Loader2 className="size-5 animate-spin text-brand-orange" />
          <span>Loading exam result details...</span>
        </div>
      </div>
    )
  }

  if (isError || !result) {
    return (
      <div className="p-12 rounded-3xl bg-white border border-rose-200 text-center flex flex-col items-center gap-3 shadow-2xs">
        <AlertCircle className="size-10 text-rose-500" />
        <h3 className="text-base font-bold text-zinc-900">
          Unable to load exam result detail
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

  const pct = Math.min(100, Math.max(0, Math.round(result.percentage)))
  const radius = 52
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (pct / 100) * circumference

  const totalQuestions = result.correctAnswers + result.wrongAnswers
  const correctPct =
    totalQuestions > 0
      ? Math.round((result.correctAnswers / totalQuestions) * 100)
      : pct

  const completedDate = result.completedAt
    ? new Date(result.completedAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "â€”"

  const subjectLabel =
    result.subjectName || result.subjects?.join(", ") || "Exam"

  return (
    <div className="flex flex-col gap-7">
      {/* Back Nav */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/parent/exams"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-zinc-200/80 hover:border-brand-orange text-xs font-bold text-zinc-700 transition-colors"
        >
          <ArrowLeft className="size-4" />
          <span>Back to Exams &amp; Results</span>
        </Link>

        {activeStudentId && (
          <Link
            href={`/parent/children/${activeStudentId}`}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#243B53] hover:bg-[#1E3348] text-white text-xs font-bold transition-colors"
          >
            <span>
              View {(child?.fullName || "Child").split(" ")[0]}&apos;s Profile
            </span>
          </Link>
        )}
      </div>

      {/* Hero Scorecard */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#243B53] via-[#2B4662] to-[#1E3A54] p-6 md:p-8 text-white shadow-lg">
        <div className="absolute -right-14 -top-14 size-64 rounded-full bg-brand-orange/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex flex-col gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 flex items-center gap-1">
                <CheckCircle2 className="size-3" />
                {result.performanceLabel || "Completed"}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-brand-orange/20 text-[#FFB543] border border-brand-orange/30">
                {subjectLabel}
              </span>
            </div>

            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              {result.title || "Exam Result"}
            </h1>

            <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-300 mt-1">
              {child?.fullName && (
                <span className="flex items-center gap-1.5">
                  <User className="size-3.5 text-brand-orange" />
                  Student:{" "}
                  <strong className="text-white">{child.fullName}</strong>
                </span>
              )}
              <span className="flex items-center gap-1.5">
                <Calendar className="size-3.5 text-brand-orange" />
                {completedDate}
              </span>
              {result.completionMinutes !== null &&
                result.completionMinutes !== undefined && (
                  <span className="flex items-center gap-1.5">
                    <Clock className="size-3.5 text-brand-orange" />
                    {result.completionMinutes} mins
                  </span>
                )}
            </div>
          </div>

          {/* Circular Score Ring */}
          <div className="flex items-center gap-5 self-start md:self-center">
            <div className="relative size-32 flex items-center justify-center shrink-0">
              <svg className="size-32 -rotate-90" viewBox="0 0 120 120">
                <circle
                  cx="60"
                  cy="60"
                  r={radius}
                  fill="none"
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth="10"
                />
                <circle
                  cx="60"
                  cy="60"
                  r={radius}
                  fill="none"
                  stroke="#FFB543"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-extrabold text-white">
                  {pct}%
                </span>
                <span className="text-[11px] font-semibold text-amber-300">
                  {result.earnedPoints}/{result.totalPoints}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Metrics Row */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-zinc-500">
              Obtained Points
            </span>
            <p className="text-2xl font-extrabold text-zinc-900 mt-1">
              {result.earnedPoints}{" "}
              <span className="text-sm font-semibold text-zinc-400">
                / {result.totalPoints}
              </span>
            </p>
          </div>
          <div className="size-11 rounded-2xl bg-amber-50 text-brand-orange border border-amber-200/60 flex items-center justify-center">
            <Award className="size-5" />
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-zinc-500">
              Correct Answers
            </span>
            <p className="text-2xl font-extrabold text-emerald-600 mt-1">
              {result.correctAnswers}
            </p>
          </div>
          <div className="size-11 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200/60 flex items-center justify-center">
            <CheckCircle2 className="size-5" />
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-zinc-500">
              Wrong Answers
            </span>
            <p className="text-2xl font-extrabold text-rose-600 mt-1">
              {result.wrongAnswers}
            </p>
          </div>
          <div className="size-11 rounded-2xl bg-rose-50 text-rose-600 border border-rose-200/60 flex items-center justify-center">
            <XCircle className="size-5" />
          </div>
        </div>
      </section>

      {/* Answer Accuracy Breakdown Card */}
      <section className="p-6 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col gap-5">
        <div className="flex items-center gap-2.5">
          <span className="p-2 rounded-xl bg-amber-50 text-brand-orange border border-amber-200/60">
            <BarChart3 className="size-4" />
          </span>
          <div>
            <h2 className="text-base font-extrabold text-zinc-900">
              Answer Accuracy Breakdown
            </h2>
            <p className="text-[11px] text-zinc-500">
              Question-level performance summary ({totalQuestions} total
              questions)
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-emerald-700">
              Correct: {result.correctAnswers} ({correctPct}%)
            </span>
            <span className="text-rose-600">
              Incorrect: {result.wrongAnswers} ({100 - correctPct}%)
            </span>
          </div>
          <div className="w-full h-3 rounded-full bg-rose-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-500"
              style={{ width: `${correctPct}%` }}
            />
          </div>
        </div>
      </section>
    </div>
  )
}
