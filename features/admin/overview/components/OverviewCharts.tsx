"use client"

import * as React from "react"
import {
  TrendingUp,
  PieChart as PieChartIcon,
  Radio,
  GraduationCap,
  ArrowUpRight,
  Star,
  Users,
  Video,
  Award,
} from "lucide-react"
import { cn } from "@/lib/utils"
import {
  EDUCATION_SYSTEMS_DATA,
  OverviewTimeframe,
  PLAN_MIX_DATA,
  REVENUE_SERIES_BY_TIMEFRAME,
  SUBJECT_EXAM_PERFORMANCE,
  WEEKLY_SESSIONS_DATA,
} from "../data/overviewMockData"

export interface OverviewChartsProps {
  timeframe: OverviewTimeframe
}

function formatCompact(val: number, isCurrency: boolean): string {
  if (val >= 1_000_000) {
    return `${(val / 1_000_000).toFixed(1)}M${isCurrency ? "" : ""}`
  }
  if (val >= 1_000) {
    return `${Math.round(val / 1_000)}K`
  }
  return String(val)
}

function buildSmoothPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return ""
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`

  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i]
    const p1 = points[i + 1]
    const cpX = (p0.x + p1.x) / 2
    d += ` C ${cpX.toFixed(1)} ${p0.y.toFixed(1)}, ${cpX.toFixed(1)} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`
  }
  return d
}

export function OverviewCharts({ timeframe }: OverviewChartsProps) {
  // Chart 1 state
  const [trendMode, setTrendMode] = React.useState<"revenue" | "growth">("revenue")
  const series = REVENUE_SERIES_BY_TIMEFRAME[timeframe]
  const [activePointIdx, setActivePointIdx] = React.useState<number>(series.length - 1)

  React.useEffect(() => {
    setActivePointIdx(series.length - 1)
  }, [series.length, timeframe])

  // Chart 2 state (Donut)
  const [hoveredPlanId, setHoveredPlanId] = React.useState<string | null>(null)

  // Chart 3 state (Weekly LiveKit sessions)
  const [activeDay, setActiveDay] = React.useState<string>("Thu")

  // Chart 4 state (Academic Systems vs Exam Pass Rates)
  const [academicTab, setAcademicTab] = React.useState<"systems" | "exams">("systems")
  const [hoveredSubject, setHoveredSubject] = React.useState<string>("Mathematics")

  // ── Chart 1 SVG Geometry ──────────────────────────────────────────────
  const chartW = 640
  const chartH = 230
  const padL = 48
  const padR = 18
  const padT = 18
  const padB = 34
  const plotW = chartW - padL - padR
  const plotH = chartH - padT - padB

  const primaryVals = series.map((s) =>
    trendMode === "revenue" ? s.revenue : s.enrollments
  )
  const secondaryVals = series.map((s) =>
    trendMode === "revenue" ? s.payouts : s.parents
  )
  const rawMax = Math.max(...primaryVals, ...secondaryVals, 1)
  const yMax = Math.ceil((rawMax * 1.15) / 10) * 10

  const primaryPoints = series.map((s, idx) => {
    const x =
      padL + (idx / Math.max(1, series.length - 1)) * plotW
    const y = padT + plotH - (primaryVals[idx] / yMax) * plotH
    return { x, y }
  })

  const secondaryPoints = series.map((s, idx) => {
    const x =
      padL + (idx / Math.max(1, series.length - 1)) * plotW
    const y = padT + plotH - (secondaryVals[idx] / yMax) * plotH
    return { x, y }
  })

  const primaryLine = buildSmoothPath(primaryPoints)
  const secondaryLine = buildSmoothPath(secondaryPoints)
  const primaryArea =
    primaryPoints.length > 0
      ? `${primaryLine} L ${primaryPoints[primaryPoints.length - 1].x.toFixed(1)} ${(
          padT + plotH
        ).toFixed(1)} L ${primaryPoints[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`
      : ""

  const safeActiveIdx = Math.min(activePointIdx, series.length - 1)
  const activeDatum = series[safeActiveIdx]
  const activePrimaryPt = primaryPoints[safeActiveIdx]
  const activeSecondaryPt = secondaryPoints[safeActiveIdx]

  const totalPrimary = primaryVals.reduce((a, b) => a + b, 0)
  const totalSecondary = secondaryVals.reduce((a, b) => a + b, 0)

  // ── Chart 2 Donut Geometry ────────────────────────────────────────────
  const totalSubscribers = PLAN_MIX_DATA.reduce((a, b) => a + b.subscribers, 0)
  const totalPlanMrr = PLAN_MIX_DATA.reduce((a, b) => a + b.revenueEgp, 0)
  const focusedPlan = PLAN_MIX_DATA.find((p) => p.id === hoveredPlanId) || null

  const donutRadius = 64
  const donutCircumference = 2 * Math.PI * donutRadius
  const donutSegments = React.useMemo(() => {
    let offsetAcc = 0
    return PLAN_MIX_DATA.map((slice) => {
      const length = (slice.percentage / 100) * donutCircumference
      const gap = 4
      const seg = {
        ...slice,
        dashArray: `${Math.max(0, length - gap)} ${donutCircumference}`,
        dashOffset: -offsetAcc,
      }
      offsetAcc += length
      return seg
    })
  }, [donutCircumference])

  // ── Chart 3 Selected Day ──────────────────────────────────────────────
  const selectedDayObj =
    WEEKLY_SESSIONS_DATA.find((d) => d.day === activeDay) ||
    WEEKLY_SESSIONS_DATA[0]
  const weeklyTotalCompleted = WEEKLY_SESSIONS_DATA.reduce(
    (a, b) => a + b.completed,
    0
  )

  // ── Chart 4 Selected Subject ──────────────────────────────────────────
  const selectedExamSubject =
    SUBJECT_EXAM_PERFORMANCE.find((s) => s.subject === hoveredSubject) ||
    SUBJECT_EXAM_PERFORMANCE[0]

  return (
    <div className="flex flex-col gap-5">
      {/* ROW 1: Dual-Series Area Chart (8 cols) + Subscription Donut Chart (4 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* CHART 1: Revenue vs Payouts / Enrollment Growth */}
        <div className="xl:col-span-8 p-5 sm:p-6 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col justify-between gap-4">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-100">
            <div>
              <div className="flex items-center gap-2">
                <span className="size-8 rounded-lg bg-amber-50 text-[#D97706] flex items-center justify-center">
                  <TrendingUp className="size-4" />
                </span>
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-[#243B53] leading-tight">
                    {trendMode === "revenue"
                      ? "Revenue & Teacher Payouts Trend"
                      : "Student & Parent Growth Velocity"}
                  </h2>
                  <p className="text-[11px] sm:text-xs text-zinc-400">
                    {trendMode === "revenue"
                      ? "Collected subscriptions vs settled instructor dues (EGP)"
                      : "New student registrations vs linked guardian accounts"}
                  </p>
                </div>
              </div>
            </div>

            {/* Metric Switcher */}
            <div className="inline-flex items-center p-1 rounded-xl bg-zinc-100/90 border border-zinc-200/70 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setTrendMode("revenue")}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer",
                  trendMode === "revenue"
                    ? "bg-[#243B53] text-white shadow-2xs"
                    : "text-zinc-500 hover:text-[#243B53]"
                )}
              >
                Revenue (EGP)
              </button>
              <button
                type="button"
                onClick={() => setTrendMode("growth")}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer",
                  trendMode === "growth"
                    ? "bg-[#243B53] text-white shadow-2xs"
                    : "text-zinc-500 hover:text-[#243B53]"
                )}
              >
                User Growth
              </button>
            </div>
          </div>

          {/* Interactive Selected Point Readout Bar */}
          {activeDatum && (
            <div className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-[#243B53]/10 text-xs">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <span className="font-extrabold text-[#243B53]">
                  {activeDatum.label}
                </span>
                <span className="inline-flex items-center gap-1.5 text-zinc-600">
                  <span className="size-2 rounded-full bg-[#F59E0B]" />
                  {trendMode === "revenue" ? "Revenue:" : "Students:"}{" "}
                  <strong className="text-[#243B53] tabular-nums">
                    {trendMode === "revenue"
                      ? `${activeDatum.revenue.toLocaleString()} EGP`
                      : activeDatum.enrollments.toLocaleString()}
                  </strong>
                </span>
                <span className="inline-flex items-center gap-1.5 text-zinc-600">
                  <span className="size-2 rounded-full bg-[#243B53]" />
                  {trendMode === "revenue" ? "Teacher Dues:" : "Parents:"}{" "}
                  <strong className="text-[#243B53] tabular-nums">
                    {trendMode === "revenue"
                      ? `${activeDatum.payouts.toLocaleString()} EGP`
                      : activeDatum.parents.toLocaleString()}
                  </strong>
                </span>
              </div>

              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0D9488]">
                <ArrowUpRight className="size-3.5" />
                {trendMode === "revenue"
                  ? `Net ${(
                      activeDatum.revenue - activeDatum.payouts
                    ).toLocaleString()} EGP`
                  : `${Math.round(
                      (activeDatum.parents / Math.max(1, activeDatum.enrollments)) *
                        100
                    )}% Parent Link Ratio`}
              </span>
            </div>
          )}

          {/* Responsive SVG Smooth Area Chart */}
          <div className="w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${chartW} ${chartH}`}
              className="w-full min-w-[460px] h-auto select-none"
              role="img"
              aria-label="Revenue and growth area chart"
            >
              <defs>
                <linearGradient id="overviewAreaOrange" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FFB543" stopOpacity="0.38" />
                  <stop offset="100%" stopColor="#FFB543" stopOpacity="0.02" />
                </linearGradient>
              </defs>

              {/* Horizontal Grid Lines & Y-Axis Labels */}
              {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                const y = padT + plotH * (1 - ratio)
                const labelVal = Math.round(yMax * ratio)
                return (
                  <g key={ratio}>
                    <line
                      x1={padL}
                      y1={y}
                      x2={chartW - padR}
                      y2={y}
                      stroke="#E4E4E7"
                      strokeDasharray={ratio === 0 ? undefined : "4 4"}
                      strokeWidth="1"
                    />
                    <text
                      x={padL - 8}
                      y={y + 3.5}
                      textAnchor="end"
                      className="fill-zinc-400 text-[10px] font-medium"
                    >
                      {formatCompact(labelVal, trendMode === "revenue")}
                    </text>
                  </g>
                )
              })}

              {/* Primary Orange Area Fill */}
              <path d={primaryArea} fill="url(#overviewAreaOrange)" />

              {/* Secondary Navy Dashed Line */}
              <path
                d={secondaryLine}
                fill="none"
                stroke="#243B53"
                strokeWidth="2.25"
                strokeDasharray="6 4"
                strokeLinecap="round"
              />

              {/* Primary Orange Smooth Line */}
              <path
                d={primaryLine}
                fill="none"
                stroke="#F59E0B"
                strokeWidth="3"
                strokeLinecap="round"
              />

              {/* Active Vertical Crosshair */}
              {activePrimaryPt && (
                <line
                  x1={activePrimaryPt.x}
                  y1={padT}
                  x2={activePrimaryPt.x}
                  y2={padT + plotH}
                  stroke="#F59E0B"
                  strokeWidth="1.25"
                  strokeDasharray="3 3"
                  opacity="0.7"
                />
              )}

              {/* Data Points + Interactive Hit Columns + X-Axis Labels */}
              {series.map((item, idx) => {
                const p1 = primaryPoints[idx]
                const p2 = secondaryPoints[idx]
                const isActive = idx === safeActiveIdx
                const colWidth = plotW / Math.max(1, series.length - 1)

                return (
                  <g
                    key={item.label}
                    className="cursor-pointer"
                    onMouseEnter={() => setActivePointIdx(idx)}
                    onClick={() => setActivePointIdx(idx)}
                  >
                    {/* Invisible wide hover target */}
                    <rect
                      x={p1.x - colWidth / 2}
                      y={padT}
                      width={colWidth}
                      height={plotH + padB}
                      fill="transparent"
                    />

                    {/* Secondary point */}
                    <circle
                      cx={p2.x}
                      cy={p2.y}
                      r={isActive ? 5 : 3}
                      fill={isActive ? "#243B53" : "#FFFFFF"}
                      stroke="#243B53"
                      strokeWidth="2"
                    />

                    {/* Primary point */}
                    {isActive && (
                      <circle
                        cx={p1.x}
                        cy={p1.y}
                        r={10}
                        fill="#FFB543"
                        opacity="0.25"
                      />
                    )}
                    <circle
                      cx={p1.x}
                      cy={p1.y}
                      r={isActive ? 5.5 : 3.5}
                      fill={isActive ? "#F59E0B" : "#FFFFFF"}
                      stroke="#F59E0B"
                      strokeWidth="2.5"
                    />

                    {/* X Axis Label */}
                    <text
                      x={p1.x}
                      y={chartH - 10}
                      textAnchor="middle"
                      className={cn(
                        "text-[11px] transition-colors",
                        isActive
                          ? "fill-[#243B53] font-extrabold"
                          : "fill-zinc-400 font-medium"
                      )}
                    >
                      {item.label}
                    </text>
                  </g>
                )
              })}
            </svg>
          </div>

          {/* Footer Summary */}
          <div className="pt-3.5 border-t border-zinc-100 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-4">
              <span className="text-zinc-500">
                Period Total:{" "}
                <strong className="text-[#243B53] font-extrabold tabular-nums">
                  {trendMode === "revenue"
                    ? `${totalPrimary.toLocaleString()} EGP`
                    : `${totalPrimary.toLocaleString()} Students`}
                </strong>
              </span>
              <span className="text-zinc-500">
                {trendMode === "revenue" ? "Payouts:" : "Linked Parents:"}{" "}
                <strong className="text-[#243B53] font-bold tabular-nums">
                  {trendMode === "revenue"
                    ? `${totalSecondary.toLocaleString()} EGP`
                    : totalSecondary.toLocaleString()}
                </strong>
              </span>
            </div>
            <span className="text-[11px] font-semibold text-zinc-400">
              Hover or tap points to inspect
            </span>
          </div>
        </div>

        {/* CHART 2: Interactive Subscription Plans Mix Donut */}
        <div className="xl:col-span-4 p-5 sm:p-6 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between pb-4 border-b border-zinc-100">
            <div className="flex items-center gap-2">
              <span className="size-8 rounded-lg bg-[#243B53]/10 text-[#243B53] flex items-center justify-center">
                <PieChartIcon className="size-4" />
              </span>
              <div>
                <h2 className="text-sm sm:text-base font-bold text-[#243B53] leading-tight">
                  Subscription Plan Mix
                </h2>
                <p className="text-[11px] sm:text-xs text-zinc-400">
                  Active plans &amp; monthly recurring share
                </p>
              </div>
            </div>
          </div>

          {/* SVG Donut Ring */}
          <div className="relative flex items-center justify-center py-2">
            <svg
              viewBox="0 0 180 180"
              className="size-44 sm:size-48 -rotate-90"
              role="img"
              aria-label="Subscription plan distribution donut chart"
            >
              <circle
                cx="90"
                cy="90"
                r={donutRadius}
                fill="none"
                stroke="#F1F5F9"
                strokeWidth="18"
              />
              {donutSegments.map((seg) => {
                const isFocused = hoveredPlanId === seg.id
                const isDimmed = hoveredPlanId !== null && !isFocused
                return (
                  <circle
                    key={seg.id}
                    cx="90"
                    cy="90"
                    r={donutRadius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth={isFocused ? 23 : 18}
                    strokeDasharray={seg.dashArray}
                    strokeDashoffset={seg.dashOffset}
                    strokeLinecap="round"
                    opacity={isDimmed ? 0.35 : 1}
                    onMouseEnter={() => setHoveredPlanId(seg.id)}
                    onMouseLeave={() => setHoveredPlanId(null)}
                    className="transition-all duration-300 cursor-pointer"
                  />
                )
              })}
            </svg>

            {/* Center Metric */}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-6">
              <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 truncate max-w-[110px]">
                {focusedPlan ? focusedPlan.name.split(" ")[0] : "Active Plans"}
              </span>
              <span className="text-xl font-extrabold text-[#243B53] tabular-nums leading-tight mt-0.5">
                {focusedPlan
                  ? `${focusedPlan.percentage}%`
                  : totalSubscribers.toLocaleString()}
              </span>
              <span className="text-[11px] font-bold text-[#D97706] tabular-nums">
                {focusedPlan
                  ? `${(focusedPlan.revenueEgp / 1000).toFixed(1)}K EGP`
                  : `${(totalPlanMrr / 1000).toFixed(1)}K EGP`}
              </span>
            </div>
          </div>

          {/* Interactive Legend */}
          <div className="flex flex-col gap-2">
            {PLAN_MIX_DATA.map((plan) => {
              const active = hoveredPlanId === plan.id
              return (
                <div
                  key={plan.id}
                  onMouseEnter={() => setHoveredPlanId(plan.id)}
                  onMouseLeave={() => setHoveredPlanId(null)}
                  className={cn(
                    "flex items-center justify-between gap-2 px-3 py-2 rounded-xl border transition-all cursor-pointer text-xs",
                    active
                      ? "bg-[#FFF9EE] border-[#FFB543]/60 shadow-2xs"
                      : "bg-zinc-50/60 border-transparent hover:bg-zinc-50"
                  )}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="size-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: plan.color }}
                    />
                    <span className="font-semibold text-[#243B53] truncate">
                      {plan.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 tabular-nums">
                    <span className="text-[11px] text-zinc-400">
                      {plan.subscribers.toLocaleString()}
                    </span>
                    <span
                      className={cn(
                        "px-2 py-0.5 rounded-full text-[10px] font-extrabold",
                        plan.badgeBg
                      )}
                    >
                      {plan.percentage}%
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* ROW 2: LiveKit Sessions Bar Chart (6 cols) + Academic Systems / Exam Performance (6 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* CHART 3: Weekly LiveKit Sessions & Attendance */}
        <div className="xl:col-span-6 p-5 sm:p-6 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col justify-between gap-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-100">
            <div className="flex items-center gap-2">
              <span className="size-8 rounded-lg bg-amber-50 text-[#D97706] flex items-center justify-center">
                <Radio className="size-4" />
              </span>
              <div>
                <h2 className="text-sm sm:text-base font-bold text-[#243B53] leading-tight">
                  Weekly LiveKit Sessions
                </h2>
                <p className="text-[11px] sm:text-xs text-zinc-400">
                  Completed vs scheduled classrooms (Sat – Fri)
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 text-[11px]">
              <span className="flex items-center gap-1.5 text-zinc-500 font-medium">
                <span className="size-2 rounded-full bg-[#243B53]" />
                Completed
              </span>
              <span className="flex items-center gap-1.5 text-zinc-500 font-medium">
                <span className="size-2 rounded-full bg-[#FFB543]" />
                Selected
              </span>
            </div>
          </div>

          {/* Interactive Column Bars */}
          <div className="h-52 flex items-end justify-between gap-2 sm:gap-4 pt-4 px-1">
            {WEEKLY_SESSIONS_DATA.map((item) => {
              const maxVal = 80
              const scheduledPct = Math.round((item.scheduled / maxVal) * 100)
              const completedPct = Math.round((item.completed / maxVal) * 100)
              const isSelected = activeDay === item.day

              return (
                <button
                  key={item.day}
                  type="button"
                  onClick={() => setActiveDay(item.day)}
                  onMouseEnter={() => setActiveDay(item.day)}
                  className="flex-1 flex flex-col items-center gap-2 group cursor-pointer focus:outline-none"
                >
                  {/* Value Pill */}
                  <span
                    className={cn(
                      "text-[11px] font-extrabold tabular-nums transition-all px-1.5 py-0.5 rounded-md",
                      isSelected
                        ? "bg-amber-50 text-[#D97706]"
                        : "text-zinc-400 group-hover:text-[#243B53]"
                    )}
                  >
                    {item.completed}
                  </span>

                  {/* Dual Layered Bar */}
                  <div className="w-full max-w-[38px] h-36 bg-zinc-100/90 rounded-xl relative overflow-hidden flex items-end">
                    {/* Scheduled background outline */}
                    <div
                      style={{ height: `${scheduledPct}%` }}
                      className="absolute inset-x-0 bottom-0 bg-[#243B53]/12 rounded-xl transition-all duration-300"
                    />
                    {/* Completed foreground */}
                    <div
                      style={{ height: `${completedPct}%` }}
                      className={cn(
                        "relative z-10 w-full rounded-xl transition-all duration-300",
                        isSelected
                          ? "bg-gradient-to-t from-[#F59E0B] to-[#FFB543] shadow-sm"
                          : "bg-[#243B53] group-hover:bg-[#334E68]"
                      )}
                    />
                  </div>

                  {/* Day Label */}
                  <span
                    className={cn(
                      "text-xs transition-colors",
                      isSelected
                        ? "font-extrabold text-[#243B53]"
                        : "font-medium text-zinc-400 group-hover:text-[#243B53]"
                    )}
                  >
                    {item.day}
                  </span>
                </button>
              )
            })}
          </div>

          {/* Interactive Selected Day Breakdown Strip */}
          <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#243B53]/10 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="flex flex-col">
              <span className="text-[10px] font-semibold text-zinc-400 uppercase">
                {selectedDayObj.day} Private 1:1
              </span>
              <span className="text-sm font-extrabold text-[#243B53] flex items-center gap-1 mt-0.5">
                <Users className="size-3.5 text-[#243B53]" />
                {selectedDayObj.privateOneOnOne}
              </span>
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-semibold text-zinc-400 uppercase">
                Group Live
              </span>
              <span className="text-sm font-extrabold text-[#243B53] flex items-center gap-1 mt-0.5">
                <Video className="size-3.5 text-[#F59E0B]" />
                {selectedDayObj.groupLive}
              </span>
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-semibold text-zinc-400 uppercase">
                Attendance
              </span>
              <span className="text-sm font-extrabold text-[#0D9488] mt-0.5 tabular-nums">
                {selectedDayObj.attendanceRate}%
              </span>
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-semibold text-zinc-400 uppercase">
                Avg Rating
              </span>
              <span className="text-sm font-extrabold text-[#D97706] flex items-center gap-1 mt-0.5">
                <Star className="size-3.5 fill-[#FFB543] text-[#FFB543]" />
                {selectedDayObj.avgRating.toFixed(1)}
              </span>
            </div>
          </div>

          <div className="pt-2 border-t border-zinc-100 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500">
            <span>
              <strong className="text-[#243B53] font-extrabold">
                {weeklyTotalCompleted}
              </strong>{" "}
              sessions completed this week
            </span>
            <span className="text-[#0D9488] font-bold flex items-center gap-0.5">
              <ArrowUpRight className="size-3.5" /> 94.9% Weekly Attendance
            </span>
          </div>
        </div>

        {/* CHART 4: Academic Systems & Exam Performance */}
        <div className="xl:col-span-6 p-5 sm:p-6 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col justify-between gap-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-100">
            <div className="flex items-center gap-2">
              <span className="size-8 rounded-lg bg-[#243B53]/10 text-[#243B53] flex items-center justify-center">
                <GraduationCap className="size-4" />
              </span>
              <div>
                <h2 className="text-sm sm:text-base font-bold text-[#243B53] leading-tight">
                  {academicTab === "systems"
                    ? "Education Systems & Tracks"
                    : "Exam Pass Rate by Subject"}
                </h2>
                <p className="text-[11px] sm:text-xs text-zinc-400">
                  {academicTab === "systems"
                    ? "Student enrollment share across academic curricula"
                    : "Auto-graded exam pass percentages & average scores"}
                </p>
              </div>
            </div>

            <div className="inline-flex items-center p-1 rounded-xl bg-zinc-100/90 border border-zinc-200/70 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setAcademicTab("systems")}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer",
                  academicTab === "systems"
                    ? "bg-[#243B53] text-white shadow-2xs"
                    : "text-zinc-500 hover:text-[#243B53]"
                )}
              >
                Systems
              </button>
              <button
                type="button"
                onClick={() => setAcademicTab("exams")}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer",
                  academicTab === "exams"
                    ? "bg-[#243B53] text-white shadow-2xs"
                    : "text-zinc-500 hover:text-[#243B53]"
                )}
              >
                Exam Rates
              </button>
            </div>
          </div>

          {academicTab === "systems" ? (
            <div className="flex flex-col gap-5 flex-1 justify-between">
              {/* Segmented Combined Distribution Bar */}
              <div className="flex flex-col gap-2">
                <div className="w-full h-3.5 rounded-full overflow-hidden flex gap-1 bg-zinc-100 p-0.5">
                  {EDUCATION_SYSTEMS_DATA.map((sys) => (
                    <div
                      key={sys.id}
                      style={{
                        width: `${sys.percentage}%`,
                        backgroundColor: sys.color,
                      }}
                      title={`${sys.name}: ${sys.percentage}%`}
                      className="h-full first:rounded-l-full last:rounded-r-full transition-all duration-500"
                    />
                  ))}
                </div>
                <div className="flex items-center justify-between text-[11px] text-zinc-400">
                  <span>4 Active Education Systems</span>
                  <span className="font-bold text-[#243B53]">
                    12,480 Enrolled Students
                  </span>
                </div>
              </div>

              {/* System Rows */}
              <div className="flex flex-col gap-3.5">
                {EDUCATION_SYSTEMS_DATA.map((sys) => (
                  <div key={sys.id} className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="min-w-0">
                        <span className="font-bold text-[#243B53] block truncate">
                          {sys.name}
                        </span>
                        <span className="text-[11px] text-zinc-400 block truncate">
                          {sys.stages}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 tabular-nums">
                        <span className="text-[11px] text-zinc-500">
                          {sys.students.toLocaleString()}
                        </span>
                        <span className="px-2 py-0.5 rounded-lg bg-[#243B53]/8 text-[#243B53] font-extrabold text-[11px]">
                          {sys.percentage}%
                        </span>
                      </div>
                    </div>
                    <div className="w-full h-2 bg-zinc-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${sys.percentage}%`,
                          backgroundColor: sys.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-4 flex-1 justify-between">
              {/* Vertical Subject Pass Rate Chart with 50% Passing Reference Line */}
              <div className="relative h-48 flex items-end justify-between gap-2 sm:gap-3 pt-4 px-1">
                {/* 50% Passing Line */}
                <div className="pointer-events-none absolute inset-x-0 bottom-[56%] border-t border-dashed border-amber-400/80 z-0">
                  <span className="absolute right-0 -top-4 text-[10px] font-bold text-[#D97706] bg-white px-1">
                    50% Pass Mark
                  </span>
                </div>

                {SUBJECT_EXAM_PERFORMANCE.map((subj) => {
                  const isFocused = hoveredSubject === subj.subject
                  return (
                    <button
                      key={subj.subject}
                      type="button"
                      onClick={() => setHoveredSubject(subj.subject)}
                      onMouseEnter={() => setHoveredSubject(subj.subject)}
                      className="relative z-10 flex-1 flex flex-col items-center gap-1.5 group cursor-pointer focus:outline-none"
                    >
                      <span
                        className={cn(
                          "text-[11px] font-extrabold tabular-nums transition-colors",
                          isFocused ? "text-[#D97706]" : "text-zinc-500"
                        )}
                      >
                        {subj.passRate}%
                      </span>
                      <div className="w-full max-w-[34px] h-32 bg-zinc-100/90 rounded-xl overflow-hidden flex items-end">
                        <div
                          style={{ height: `${subj.passRate}%` }}
                          className={cn(
                            "w-full rounded-xl transition-all duration-300",
                            isFocused
                              ? "bg-gradient-to-t from-[#F59E0B] to-[#FFB543]"
                              : "bg-[#243B53] group-hover:bg-[#0D9488]"
                          )}
                        />
                      </div>
                      <span
                        className={cn(
                          "text-[11px] transition-colors",
                          isFocused
                            ? "font-extrabold text-[#243B53]"
                            : "font-medium text-zinc-400"
                        )}
                      >
                        {subj.shortLabel}
                      </span>
                    </button>
                  )
                })}
              </div>

              {/* Selected Subject Detail Pill */}
              <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#243B53]/10 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2">
                  <Award className="size-4 text-[#F59E0B]" />
                  <span className="font-extrabold text-[#243B53]">
                    {selectedExamSubject.subject}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-4 tabular-nums">
                  <span className="text-zinc-500">
                    Pass Rate:{" "}
                    <strong className="text-[#0D9488]">
                      {selectedExamSubject.passRate}%
                    </strong>
                  </span>
                  <span className="text-zinc-500">
                    Avg Score:{" "}
                    <strong className="text-[#243B53]">
                      {selectedExamSubject.avgScore}%
                    </strong>
                  </span>
                  <span className="text-zinc-500">
                    Attempts:{" "}
                    <strong className="text-[#243B53]">
                      {selectedExamSubject.attempts.toLocaleString()}
                    </strong>
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Card Footer */}
          <div className="pt-2 border-t border-zinc-100 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500">
            <span>
              {academicTab === "systems"
                ? "Primary (34%) • Prep (31%) • Secondary (35%)"
                : "148 Published Exams • Auto-Graded Analytics"}
            </span>
            <span className="font-extrabold text-[#243B53]">
              {academicTab === "systems" ? "98.2% Mapped" : "88.6% Overall Pass"}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
