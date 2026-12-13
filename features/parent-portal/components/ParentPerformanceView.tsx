"use client"

import * as React from "react"
import Link from "next/link"
import {
  Award,
  TrendingUp,
  Target,
  BarChart3,
  BookOpen,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  Loader2,
  AlertCircle,
} from "lucide-react"
import {
  useParentChildDetails,
  useParentChildExams,
  useParentChildren,
} from "../hooks/useParentPortal"
import { useParentPortalStore } from "../stores/useParentPortalStore"
import { ParentChildSelector } from "./ParentChildSelector"

export function ParentPerformanceView() {
  const selectedChildId = useParentPortalStore((s) => s.selectedChildId)
  const { data: children = [] } = useParentChildren()
  const activeStudentId = selectedChildId || children[0]?.studentId || null

  const {
    data: details,
    isLoading,
    isError,
    refetch,
  } = useParentChildDetails(activeStudentId)
  const { data: exams } = useParentChildExams(activeStudentId)

  const subjects = details?.subjects ?? []
  const previousResults = exams?.previousResults ?? []

  const scoredSubjects = subjects.filter(
    (s) => s.score !== null && s.score !== undefined
  )
  const sortedSubjects = [...scoredSubjects].sort((a, b) => {
    const pctA = ((a.score ?? 0) / (a.maxScore || 100)) * 100
    const pctB = ((b.score ?? 0) / (b.maxScore || 100)) * 100
    return pctB - pctA
  })

  const strongestSubject = sortedSubjects[0]
  const lowestSubject = sortedSubjects[sortedSubjects.length - 1]
  const excellentCount = scoredSubjects.filter(
    (s) => ((s.score ?? 0) / (s.maxScore || 100)) * 100 >= 90
  ).length

  // Chronological exam percentage trajectory for SVG chart
  const trendPoints = [...previousResults]
    .sort((a, b) => {
      const tA = a.completedAt ? new Date(a.completedAt).getTime() : 0
      const tB = b.completedAt ? new Date(b.completedAt).getTime() : 0
      return tA - tB
    })
    .slice(-6)
    .map((r, i) => ({
      label: r.completedAt
        ? new Date(r.completedAt).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          })
        : `Exam ${i + 1}`,
      value: Math.round(r.percentage),
    }))

  const chartW = 520
  const chartH = 180
  const padX = 40
  const padY = 24
  const minVal = 0
  const maxVal = 100

  const coords = trendPoints.map((p, idx) => {
    const x =
      trendPoints.length === 1
        ? chartW / 2
        : padX + (idx / (trendPoints.length - 1)) * (chartW - padX * 2)
    const y =
      chartH -
      padY -
      ((p.value - minVal) / (maxVal - minVal)) * (chartH - padY * 2)
    return { ...p, x, y }
  })

  const polylinePoints = coords.map((c) => `${c.x},${c.y}`).join(" ")
  const areaPath =
    coords.length > 1
      ? `M ${coords[0].x},${chartH - padY} ` +
        coords.map((c) => `L ${c.x},${c.y}`).join(" ") +
        ` L ${coords[coords.length - 1].x},${chartH - padY} Z`
      : ""

  return (
    <div className="flex flex-col gap-7">
      {/* Child Selector */}
      <ParentChildSelector
        childrenList={children}
        title="Performance Analytics Context"
        subtitle="Select a child to inspect their subject mastery, grade bars, and exam trajectory"
      />

      {isLoading ? (
        <div className="p-14 rounded-3xl bg-white border border-zinc-200/80 flex items-center justify-center gap-2 text-xs font-semibold text-zinc-500">
          <Loader2 className="size-5 animate-spin text-brand-orange" />
          <span>Loading performance analytics...</span>
        </div>
      ) : isError ? (
        <div className="p-12 rounded-3xl bg-white border border-rose-200 text-center flex flex-col items-center gap-3 shadow-2xs">
          <AlertCircle className="size-10 text-rose-500" />
          <h3 className="text-base font-bold text-zinc-900">
            Unable to load performance data
          </h3>
          <button
            type="button"
            onClick={() => refetch()}
            className="px-5 py-2.5 rounded-xl bg-brand-orange text-white font-bold text-xs cursor-pointer"
          >
            Retry
          </button>
        </div>
      ) : (
        <>
          {/* Performance Overview Cards */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-3xl bg-gradient-to-br from-zinc-900 via-zinc-900 to-amber-950 text-white shadow-md flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-300">
                  Overall Average
                </span>
                <Award className="size-5 text-brand-orange" />
              </div>
              <div>
                <span className="text-3xl font-extrabold tracking-tight text-amber-300">
                  {details?.overallAveragePercent !== null &&
                  details?.overallAveragePercent !== undefined
                    ? `${Number(details.overallAveragePercent).toFixed(1)}%`
                    : "—"}
                </span>
                <p className="text-[11px] text-zinc-300 mt-1">
                  {details?.performanceLabel || "Academic Standing"} •{" "}
                  {excellentCount}/{subjects.length} Distinctions
                </p>
              </div>
            </div>

            <div className="p-5 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-500">
                  Strongest Subject
                </span>
                <span className="size-9 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200/60 flex items-center justify-center">
                  <CheckCircle2 className="size-4" />
                </span>
              </div>
              <div>
                <span className="text-lg font-extrabold text-zinc-900 block truncate">
                  {strongestSubject?.subjectName || "—"}
                </span>
                <span className="text-xs font-bold text-emerald-600">
                  {strongestSubject
                    ? `${strongestSubject.score}/${strongestSubject.maxScore} (${
                        strongestSubject.performanceLabel || "Top"
                      })`
                    : "No grades yet"}
                </span>
              </div>
            </div>

            <div className="p-5 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-500">
                  Focus Opportunity
                </span>
                <span className="size-9 rounded-xl bg-amber-50 text-amber-600 border border-amber-200/60 flex items-center justify-center">
                  <AlertTriangle className="size-4" />
                </span>
              </div>
              <div>
                <span className="text-lg font-extrabold text-zinc-900 block truncate">
                  {lowestSubject?.subjectName || "—"}
                </span>
                <span className="text-xs font-bold text-amber-700">
                  {lowestSubject
                    ? `${lowestSubject.score}/${lowestSubject.maxScore} (${
                        lowestSubject.performanceLabel || "Review"
                      })`
                    : "No grades yet"}
                </span>
              </div>
            </div>

            <div className="p-5 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-500">
                  Completed Exams
                </span>
                <span className="size-9 rounded-xl bg-blue-50 text-blue-600 border border-blue-200/60 flex items-center justify-center">
                  <Target className="size-4" />
                </span>
              </div>
              <div>
                <span className="text-2xl font-extrabold text-zinc-900 block">
                  {previousResults.length}
                </span>
                <span className="text-[11px] text-zinc-500">
                  Across {subjects.length} enrolled subject(s)
                </span>
              </div>
            </div>
          </section>

          {/* Two-Column Analytics: Exam Trajectory Chart + Subject Comparison */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Exam Score Trajectory Chart */}
            <section className="lg:col-span-7 p-6 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col gap-5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="p-2 rounded-xl bg-amber-50 text-brand-orange border border-amber-200/60">
                    <TrendingUp className="size-4" />
                  </span>
                  <div>
                    <h2 className="text-base font-extrabold text-zinc-900">
                      Exam Score Trajectory
                    </h2>
                    <p className="text-[11px] text-zinc-500">
                      Percentage progression across recent completed exams
                    </p>
                  </div>
                </div>
              </div>

              {coords.length > 0 ? (
                <div className="w-full overflow-x-auto">
                  <svg
                    viewBox={`0 0 ${chartW} ${chartH}`}
                    className="w-full h-52 min-w-[360px]"
                  >
                    <defs>
                      <linearGradient
                        id="parentPerfGrad"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#FFB543"
                          stopOpacity="0.32"
                        />
                        <stop
                          offset="100%"
                          stopColor="#FFB543"
                          stopOpacity="0.02"
                        />
                      </linearGradient>
                    </defs>

                    {[25, 50, 75, 100].map((val) => {
                      const y =
                        chartH -
                        padY -
                        ((val - minVal) / (maxVal - minVal)) *
                          (chartH - padY * 2)
                      return (
                        <g key={val}>
                          <line
                            x1={padX}
                            x2={chartW - padX}
                            y1={y}
                            y2={y}
                            stroke="#E4E4E7"
                            strokeDasharray="4 4"
                            strokeWidth="1"
                          />
                          <text
                            x={padX - 8}
                            y={y + 4}
                            textAnchor="end"
                            className="fill-zinc-400 text-[10px] font-semibold"
                          >
                            {val}%
                          </text>
                        </g>
                      )
                    })}

                    {areaPath && (
                      <path d={areaPath} fill="url(#parentPerfGrad)" />
                    )}

                    {coords.length > 1 && (
                      <polyline
                        fill="none"
                        stroke="#F59E0B"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        points={polylinePoints}
                      />
                    )}

                    {coords.map((c, idx) => (
                      <g key={`${c.label}-${idx}`}>
                        <circle
                          cx={c.x}
                          cy={c.y}
                          r="5.5"
                          fill="#FFFFFF"
                          stroke="#D97706"
                          strokeWidth="3"
                        />
                        <text
                          x={c.x}
                          y={c.y - 11}
                          textAnchor="middle"
                          className="fill-zinc-800 text-[10px] font-bold"
                        >
                          {c.value}%
                        </text>
                        <text
                          x={c.x}
                          y={chartH - 5}
                          textAnchor="middle"
                          className="fill-zinc-500 text-[10px] font-semibold"
                        >
                          {c.label}
                        </text>
                      </g>
                    ))}
                  </svg>
                </div>
              ) : (
                <div className="p-10 rounded-2xl bg-zinc-50 border border-dashed border-zinc-200 text-center text-xs text-zinc-500">
                  Complete exams to see score trajectory over time.
                </div>
              )}
            </section>

            {/* Subject Grade Vertical Bar Comparison */}
            <section className="lg:col-span-5 p-6 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col gap-5">
              <div className="flex items-center gap-2.5">
                <span className="p-2 rounded-xl bg-amber-50 text-brand-orange border border-amber-200/60">
                  <BarChart3 className="size-4" />
                </span>
                <div>
                  <h2 className="text-base font-extrabold text-zinc-900">
                    Subject Comparison
                  </h2>
                  <p className="text-[11px] text-zinc-500">
                    Relative mastery across enrolled subjects
                  </p>
                </div>
              </div>

              {subjects.length > 0 ? (
                <div className="flex items-end justify-between gap-3 h-52 pt-4 px-2 overflow-x-auto">
                  {subjects.slice(0, 8).map((sub) => {
                    const pct =
                      sub.score !== null && sub.score !== undefined
                        ? Math.min(
                            100,
                            Math.round((sub.score / (sub.maxScore || 100)) * 100)
                          )
                        : 0
                    return (
                      <div
                        key={sub.subjectId}
                        className="flex-1 min-w-[40px] flex flex-col items-center gap-2 h-full justify-end"
                      >
                        <span className="text-[10px] font-extrabold text-zinc-700">
                          {pct}%
                        </span>
                        <div className="w-full max-w-[36px] bg-zinc-100 rounded-xl h-36 flex items-end overflow-hidden p-0.5">
                          <div
                            className={`w-full rounded-lg transition-all duration-500 ${
                              pct >= 90
                                ? "bg-emerald-500"
                                : pct >= 75
                                ? "bg-brand-orange"
                                : "bg-rose-500"
                            }`}
                            style={{ height: `${pct}%` }}
                          />
                        </div>
                        <span
                          className="text-[10px] font-semibold text-zinc-500 text-center truncate w-full"
                          title={sub.subjectName || "Subject"}
                        >
                          {(sub.subjectName || "Sub").split(" ")[0]}
                        </span>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="p-10 rounded-2xl bg-zinc-50 border border-dashed border-zinc-200 text-center text-xs text-zinc-500">
                  No subject scores available yet.
                </div>
              )}
            </section>
          </div>

          {/* Subject Grade Bars Breakdown */}
          <section className="p-6 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col gap-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="p-2 rounded-xl bg-amber-50 text-brand-orange border border-amber-200/60">
                  <BookOpen className="size-4" />
                </span>
                <div>
                  <h2 className="text-base font-extrabold text-zinc-900">
                    Detailed Subject Grade Bars
                  </h2>
                  <p className="text-[11px] text-zinc-500">
                    Breakdown by subject with completed exams count
                  </p>
                </div>
              </div>

              <Link
                href="/parent/exams"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold self-start sm:self-auto"
              >
                <span>View Exam Results</span>
                <ArrowRight className="size-3.5" />
              </Link>
            </div>

            {subjects.length > 0 ? (
              <div className="flex flex-col gap-4">
                {subjects.map((subject) => {
                  const maxScore = subject.maxScore || 100
                  const pct =
                    subject.score !== null && subject.score !== undefined
                      ? Math.min(100, Math.round((subject.score / maxScore) * 100))
                      : 0
                  return (
                    <div
                      key={subject.subjectId}
                      className="p-4 rounded-2xl bg-zinc-50/80 border border-zinc-200/70 flex flex-col gap-2.5"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="text-sm font-extrabold text-zinc-900 truncate">
                            {subject.subjectName || "Subject"}
                          </span>
                          <span className="text-xs text-zinc-500">
                            • {subject.completedExamsCount} exam(s)
                          </span>
                        </div>

                        <div className="flex items-center gap-3">
                          {subject.performanceLabel && (
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white border border-zinc-200 text-zinc-700">
                              {subject.performanceLabel}
                            </span>
                          )}
                          <span className="text-sm font-extrabold text-zinc-900 min-w-[68px] text-right">
                            {subject.score !== null && subject.score !== undefined
                              ? `${subject.score}/${maxScore}`
                              : "—"}
                          </span>
                        </div>
                      </div>

                      <div className="w-full h-2.5 rounded-full bg-zinc-200/70 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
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
              <div className="p-10 rounded-2xl bg-zinc-50 border border-dashed border-zinc-200 text-center text-xs text-zinc-500">
                No subject grades recorded yet.
              </div>
            )}
          </section>
        </>
      )}
    </div>
  )
}
