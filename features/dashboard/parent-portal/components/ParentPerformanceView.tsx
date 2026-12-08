"use client"

import * as React from "react"
import Link from "next/link"
import {
  Award,
  TrendingUp,
  TrendingDown,
  Target,
  BarChart3,
  BookOpen,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
} from "lucide-react"
import { MOCK_PARENT_CHILDREN } from "../data/mockParentData"
import { useParentPortalStore } from "../stores/useParentPortalStore"
import { ParentChildSelector } from "./ParentChildSelector"

export function ParentPerformanceView() {
  const selectedChildId = useParentPortalStore((s) => s.selectedChildId)
  const child =
    MOCK_PARENT_CHILDREN.find((c) => c.id === selectedChildId) ||
    MOCK_PARENT_CHILDREN[0]

  const sortedSubjects = [...child.subjects].sort((a, b) => b.grade - a.grade)
  const strongestSubject = sortedSubjects[0]
  const lowestSubject = sortedSubjects[sortedSubjects.length - 1]
  const excellentCount = child.subjects.filter((s) => s.grade >= 90).length

  // Monthly trend SVG coordinates
  const points = child.monthlyPerformance
  const chartW = 520
  const chartH = 180
  const padX = 36
  const padY = 24
  const minVal = 65
  const maxVal = 100

  const coords = points.map((p, idx) => {
    const x =
      padX +
      (idx / Math.max(points.length - 1, 1)) * (chartW - padX * 2)
    const y =
      chartH -
      padY -
      ((p.average - minVal) / (maxVal - minVal)) * (chartH - padY * 2)
    return { ...p, x, y }
  })

  const polylinePoints = coords.map((c) => `${c.x},${c.y}`).join(" ")
  const areaPath =
    coords.length > 0
      ? `M ${coords[0].x},${chartH - padY} ` +
        coords.map((c) => `L ${c.x},${c.y}`).join(" ") +
        ` L ${coords[coords.length - 1].x},${chartH - padY} Z`
      : ""

  return (
    <div className="flex flex-col gap-7">
      {/* Child Selector */}
      <ParentChildSelector
        title="Performance Analytics Context"
        subtitle="Select a child to inspect their subject mastery, grade bars, and monthly trajectory"
      />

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
              {child.overallAverage}%
            </span>
            <p className="text-[11px] text-zinc-300 mt-1">
              {child.classRank} • {excellentCount}/{child.subjectCount} Distinctions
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
              {strongestSubject?.subjectName}
            </span>
            <span className="text-xs font-bold text-emerald-600">
              {strongestSubject?.grade}/{strongestSubject?.maxGrade} ({strongestSubject?.status})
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
              {lowestSubject?.subjectName}
            </span>
            <span className="text-xs font-bold text-amber-700">
              {lowestSubject?.grade}/{lowestSubject?.maxGrade} ({lowestSubject?.status})
            </span>
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500">
              Attendance Rate
            </span>
            <span className="size-9 rounded-xl bg-blue-50 text-blue-600 border border-blue-200/60 flex items-center justify-center">
              <Target className="size-4" />
            </span>
          </div>
          <div>
            <span className="text-2xl font-extrabold text-zinc-900 block">
              {child.attendanceRate}%
            </span>
            <span className="text-[11px] text-zinc-500">
              Consistent term engagement
            </span>
          </div>
        </div>
      </section>

      {/* Two-Column Analytics: Monthly Trend Chart + Subject Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Monthly Trend Line Chart */}
        <section className="lg:col-span-7 p-6 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col gap-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-xl bg-amber-50 text-brand-orange border border-amber-200/60">
                <TrendingUp className="size-4" />
              </span>
              <div>
                <h2 className="text-base font-extrabold text-zinc-900">
                  Monthly Performance Trajectory
                </h2>
                <p className="text-[11px] text-zinc-500">
                  Average grade progression for {child.firstName} across the academic year
                </p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold">
              +{(points[points.length - 1].average - points[0].average).toFixed(1)}% Growth
            </span>
          </div>

          <div className="w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${chartW} ${chartH}`}
              className="w-full h-52 min-w-[380px]"
            >
              <defs>
                <linearGradient id="parentPerfGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FFB543" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="#FFB543" stopOpacity="0.02" />
                </linearGradient>
              </defs>

              {/* Horizontal grid lines */}
              {[70, 80, 90, 100].map((val) => {
                const y =
                  chartH -
                  padY -
                  ((val - minVal) / (maxVal - minVal)) * (chartH - padY * 2)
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

              {/* Area fill */}
              <path d={areaPath} fill="url(#parentPerfGrad)" />

              {/* Line */}
              <polyline
                fill="none"
                stroke="#F59E0B"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={polylinePoints}
              />

              {/* Data points */}
              {coords.map((c) => (
                <g key={c.month}>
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
                    {c.average}%
                  </text>
                  <text
                    x={c.x}
                    y={chartH - 5}
                    textAnchor="middle"
                    className="fill-zinc-500 text-[10px] font-semibold"
                  >
                    {c.month}
                  </text>
                </g>
              ))}
            </svg>
          </div>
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

          <div className="flex items-end justify-between gap-3 h-52 pt-4 px-2">
            {child.subjects.map((sub) => {
              const pct = Math.round((sub.grade / sub.maxGrade) * 100)
              return (
                <div
                  key={sub.id}
                  className="flex-1 flex flex-col items-center gap-2 h-full justify-end group"
                >
                  <span className="text-[10px] font-extrabold text-zinc-700">
                    {pct}%
                  </span>
                  <div className="w-full max-w-[36px] bg-zinc-100 rounded-xl h-36 flex items-end overflow-hidden p-0.5">
                    <div
                      className={`w-full rounded-lg transition-all duration-500 ${
                        pct >= 90
                          ? "bg-emerald-500"
                          : pct >= 80
                          ? "bg-brand-orange"
                          : "bg-rose-500"
                      }`}
                      style={{ height: `${pct}%` }}
                    />
                  </div>
                  <span
                    className="text-[10px] font-semibold text-zinc-500 text-center truncate w-full"
                    title={sub.subjectName}
                  >
                    {sub.subjectName.split(" ")[0]}
                  </span>
                </div>
              )
            })}
          </div>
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
                Breakdown by subject with teacher info and term trend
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

        <div className="flex flex-col gap-4">
          {child.subjects.map((subject) => {
            const pct = Math.round((subject.grade / subject.maxGrade) * 100)
            return (
              <div
                key={subject.id}
                className="p-4 rounded-2xl bg-zinc-50/80 border border-zinc-200/70 flex flex-col gap-2.5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-sm font-extrabold text-zinc-900 truncate">
                      {subject.subjectName}
                    </span>
                    <span className="text-xs text-zinc-500 hidden sm:inline">
                      • {subject.teacherName}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-bold ${
                        subject.trend >= 0 ? "text-emerald-600" : "text-rose-600"
                      }`}
                    >
                      {subject.trend >= 0 ? (
                        <TrendingUp className="size-3.5" />
                      ) : (
                        <TrendingDown className="size-3.5" />
                      )}
                      {subject.trend >= 0 ? `+${subject.trend}%` : `${subject.trend}%`}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white border border-zinc-200 text-zinc-700">
                      {subject.status}
                    </span>
                    <span className="text-sm font-extrabold text-zinc-900 min-w-[60px] text-right">
                      {subject.grade}/{subject.maxGrade}
                    </span>
                  </div>
                </div>

                <div className="w-full h-2.5 rounded-full bg-zinc-200/70 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      pct >= 90
                        ? "bg-emerald-500"
                        : pct >= 80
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
    </div>
  )
}
