"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowLeft,
  Award,
  Calendar,
  Clock,
  User,
  CheckCircle2,
  BarChart3,
  MessageSquare,
  TrendingUp,
} from "lucide-react"
import {
  MOCK_EXAM_RESULTS,
  MOCK_PARENT_CHILDREN,
} from "../data/mockParentData"

interface ParentExamDetailViewProps {
  examId: string
}

export function ParentExamDetailView({ examId }: ParentExamDetailViewProps) {
  const result =
    MOCK_EXAM_RESULTS.find((r) => r.id === examId) || MOCK_EXAM_RESULTS[0]
  const child =
    MOCK_PARENT_CHILDREN.find((c) => c.id === result.childId) ||
    MOCK_PARENT_CHILDREN[0]

  const diffFromClass = result.percentage - result.classAverage

  // Circular gauge SVG math
  const radius = 52
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset =
    circumference - (result.percentage / 100) * circumference

  return (
    <div className="flex flex-col gap-7">
      {/* Back Nav */}
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/parent/exams"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-zinc-200/80 hover:border-brand-orange text-xs font-bold text-zinc-700 transition-colors"
        >
          <ArrowLeft className="size-4" />
          <span>Back to Exams & Results</span>
        </Link>

        <Link
          href={`/parent/children/${child.id}`}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold transition-colors"
        >
          <span>View {child.firstName}&apos;s Profile</span>
        </Link>
      </div>

      {/* Hero Scorecard */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-zinc-900 via-zinc-900 to-amber-950 p-6 md:p-8 text-white shadow-lg">
        <div className="absolute -right-14 -top-14 size-64 rounded-full bg-brand-orange/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex flex-col gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 flex items-center gap-1">
                <CheckCircle2 className="size-3" />
                {result.status}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-brand-orange/20 text-[#FFB543] border border-brand-orange/30">
                {result.subjectName}
              </span>
            </div>

            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              {result.examName}
            </h1>

            <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-300 mt-1">
              <span className="flex items-center gap-1.5">
                <User className="size-3.5 text-brand-orange" />
                Student: <strong className="text-white">{child.fullName}</strong>
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar className="size-3.5 text-brand-orange" />
                {result.date}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="size-3.5 text-brand-orange" />
                {result.durationMinutes} mins
              </span>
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
                  {result.percentage}%
                </span>
                <span className="text-[11px] font-semibold text-amber-300">
                  {result.obtainedGrade}/{result.totalGrade}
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
              Obtained Score
            </span>
            <p className="text-2xl font-extrabold text-zinc-900 mt-1">
              {result.obtainedGrade}{" "}
              <span className="text-sm font-semibold text-zinc-400">
                / {result.totalGrade}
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
              Class Average
            </span>
            <p className="text-2xl font-extrabold text-zinc-900 mt-1">
              {result.classAverage}%
            </p>
          </div>
          <div className="size-11 rounded-2xl bg-blue-50 text-blue-600 border border-blue-200/60 flex items-center justify-center">
            <BarChart3 className="size-5" />
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-zinc-500">
              vs Class Average
            </span>
            <p
              className={`text-2xl font-extrabold mt-1 ${
                diffFromClass >= 0 ? "text-emerald-600" : "text-rose-600"
              }`}
            >
              {diffFromClass >= 0 ? `+${diffFromClass}%` : `${diffFromClass}%`}
            </p>
          </div>
          <div className="size-11 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200/60 flex items-center justify-center">
            <TrendingUp className="size-5" />
          </div>
        </div>
      </section>

      {/* Two-Column Breakdown: Section Scores + Teacher Remarks */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 p-6 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col gap-5">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-amber-50 text-brand-orange border border-amber-200/60">
              <BarChart3 className="size-4" />
            </span>
            <div>
              <h2 className="text-base font-extrabold text-zinc-900">
                Section Score Breakdown
              </h2>
              <p className="text-[11px] text-zinc-500">
                Performance across individual exam sections
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            {result.sections.map((sec) => {
              const pct = Math.round((sec.obtained / sec.total) * 100)
              return (
                <div
                  key={sec.title}
                  className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/70 flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-zinc-800">{sec.title}</span>
                    <span className="font-extrabold text-zinc-900">
                      {sec.obtained} / {sec.total} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-zinc-200/70 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        pct >= 85
                          ? "bg-emerald-500"
                          : pct >= 70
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
        </section>

        <section className="lg:col-span-5 p-6 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col gap-4">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-amber-50 text-brand-orange border border-amber-200/60">
              <MessageSquare className="size-4" />
            </span>
            <div>
              <h2 className="text-base font-extrabold text-zinc-900">
                Teacher Remarks
              </h2>
              <p className="text-[11px] text-zinc-500">
                Graded by {result.teacherName}
              </p>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-[#FFF9F2] border border-amber-200/70 text-sm text-zinc-700 leading-relaxed">
            &ldquo;{result.teacherRemarks}&rdquo;
          </div>

          <div className="mt-auto pt-4 border-t border-zinc-100 flex items-center justify-between text-xs text-zinc-500">
            <span>Instructor</span>
            <span className="font-bold text-zinc-900">{result.teacherName}</span>
          </div>
        </section>
      </div>
    </div>
  )
}
