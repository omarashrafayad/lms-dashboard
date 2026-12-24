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
  Inbox,
} from "lucide-react"
import { cn } from "@/lib/utils"
import {
  CoursesAndExamsKpi,
  OverviewActivePlans,
  OverviewEducationSystemsAndTracks,
  OverviewRevenueChart,
  OverviewWeeklyLiveKitSessions,
} from "../types/overview.types"

export interface OverviewChartsProps {
  revenueChart?: OverviewRevenueChart | null
  activePlans?: OverviewActivePlans | null
  weeklyLiveKitSessions?: OverviewWeeklyLiveKitSessions | null
  educationSystemsAndTracks?: OverviewEducationSystemsAndTracks | null
  coursesAndExams?: CoursesAndExamsKpi | null
  currency?: string | null
}

const CHART_PALETTE = [
  { color: "#243B53", badgeBg: "bg-[#243B53]/10 text-[#243B53]" },
  { color: "#F59E0B", badgeBg: "bg-amber-50 text-[#B45309]" },
  { color: "#0D9488", badgeBg: "bg-teal-50 text-[#0F766E]" },
  { color: "#FFB543", badgeBg: "bg-[#FFF4DE] text-[#D97706]" },
  { color: "#3B5D80", badgeBg: "bg-slate-100 text-[#243B53]" },
  { color: "#627D98", badgeBg: "bg-zinc-100 text-zinc-600" },
]

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function formatCompact(val: number): string {
  if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}M`
  if (val >= 1_000) return `${Math.round(val / 1_000)}K`
  return String(Math.round(val))
}

function formatPct(val: number): string {
  return Number.isInteger(val) ? String(val) : val.toFixed(1)
}

function formatExamLabel(raw?: string | null, index = 0): {
  short: string
  full: string
} {
  const clean = (raw || "").trim()
  if (!clean) {
    return { short: `Group ${index + 1}`, full: `Group ${index + 1}` }
  }
  if (UUID_REGEX.test(clean)) {
    const shortId = clean.slice(0, 6).toUpperCase()
    return { short: `Subj #${shortId}`, full: `Subject (${shortId})` }
  }
  if (clean.length > 10) {
    return { short: `${clean.slice(0, 8)}…`, full: clean }
  }
  return { short: clean, full: clean }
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

export function OverviewCharts({
  revenueChart,
  activePlans,
  weeklyLiveKitSessions,
  educationSystemsAndTracks,
  coursesAndExams,
  currency,
}: OverviewChartsProps) {
  const resolvedCurrency = revenueChart?.currency || currency || "EGP"

  // ── Chart 1: Revenue vs Teacher Dues (Bucket vs Cumulative) ───────────
  const [seriesMode, setSeriesMode] = React.useState<"bucket" | "cumulative">("bucket")
  const points = revenueChart?.points ?? []
  const [activePointIdx, setActivePointIdx] = React.useState<number>(
    Math.max(0, points.length - 1)
  )

  React.useEffect(() => {
    const lastNonZero = [...points]
      .map((p, idx) => ({ p, idx }))
      .reverse()
      .find(({ p }) => p.revenue > 0 || p.teacherDues > 0)
    setActivePointIdx(
      lastNonZero ? lastNonZero.idx : Math.max(0, points.length - 1)
    )
  }, [points])

  // ── Chart 2: Active Plans Donut ───────────────────────────────────────
  const [hoveredPlanId, setHoveredPlanId] = React.useState<string | null>(null)
  const normalizedPlans = React.useMemo(() => {
    const rawItems = activePlans?.items ?? []
    const totalSubsFallback = rawItems.reduce(
      (sum, item) =>
        sum +
        (item.subscribersCount ??
          item.subscribers ??
          item.activeSubscriptionsCount ??
          item.subscriptionsCount ??
          0),
      0
    )

    return rawItems.map((item, idx) => {
      const palette = CHART_PALETTE[idx % CHART_PALETTE.length]
      const count =
        item.subscribersCount ??
        item.subscribers ??
        item.activeSubscriptionsCount ??
        item.subscriptionsCount ??
        0
      const revenueVal = item.revenue ?? item.amount ?? 0
      const pct =
        item.percentage != null
          ? item.percentage
          : totalSubsFallback > 0
            ? Math.round((count / totalSubsFallback) * 1000) / 10
            : 0

      return {
        id: item.planId || item.id || `plan-${idx}`,
        name: item.planName || item.name || item.tier || `Plan ${idx + 1}`,
        subscribers: count,
        revenue: revenueVal,
        percentage: pct,
        color: palette.color,
        badgeBg: palette.badgeBg,
      }
    })
  }, [activePlans?.items])

  // ── Chart 3: Weekly LiveKit Sessions ──────────────────────────────────
  const weekDays = weeklyLiveKitSessions?.days ?? []
  const defaultSelectedDay = React.useMemo(() => {
    const flagged = weekDays.find((d) => d.isSelected)
    if (flagged) return flagged.dayLabel
    const withData = [...weekDays].reverse().find((d) => d.totalCount > 0 || d.completedCount > 0)
    if (withData) return withData.dayLabel
    return weekDays[0]?.dayLabel || ""
  }, [weekDays])

  const [activeDay, setActiveDay] = React.useState<string>(defaultSelectedDay)
  React.useEffect(() => {
    if (defaultSelectedDay) setActiveDay(defaultSelectedDay)
  }, [defaultSelectedDay])

  // ── Chart 4: Education Systems & Exam Rates ───────────────────────────
  const [academicTab, setAcademicTab] = React.useState<"systems" | "exams">("systems")
  const systemsList = educationSystemsAndTracks?.systems ?? []
  const stageBreakdown = educationSystemsAndTracks?.stageBreakdown ?? []
  const examRates = educationSystemsAndTracks?.examRates ?? []
  const [activeExamIdx, setActiveExamIdx] = React.useState<number>(0)

  React.useEffect(() => {
    const bestIdx = examRates.findIndex((e) => e.passRate > 0)
    setActiveExamIdx(bestIdx >= 0 ? bestIdx : 0)
  }, [examRates])

  // ── Chart 1 SVG Geometry ──────────────────────────────────────────────
  const chartW = 640
  const chartH = 230
  const padL = 48
  const padR = 18
  const padT = 18
  const padB = 34
  const plotW = chartW - padL - padR
  const plotH = chartH - padT - padB

  const primaryVals = points.map((s) =>
    seriesMode === "bucket" ? s.revenue : s.cumulativeRevenue
  )
  const secondaryVals = points.map((s) =>
    seriesMode === "bucket" ? s.teacherDues : s.cumulativeTeacherDues
  )
  const rawMax = Math.max(...primaryVals, ...secondaryVals, 0)
  const yMax = rawMax > 0 ? Math.ceil((rawMax * 1.15) / 10) * 10 : 100

  const primaryPoints = points.map((_, idx) => {
    const x =
      points.length <= 1
        ? padL + plotW / 2
        : padL + (idx / (points.length - 1)) * plotW
    const y = padT + plotH - (primaryVals[idx] / yMax) * plotH
    return { x, y }
  })

  const secondaryPoints = points.map((_, idx) => {
    const x =
      points.length <= 1
        ? padL + plotW / 2
        : padL + (idx / (points.length - 1)) * plotW
    const y = padT + plotH - (secondaryVals[idx] / yMax) * plotH
    return { x, y }
  })

  const primaryLine = buildSmoothPath(primaryPoints)
  const secondaryLine = buildSmoothPath(secondaryPoints)
  const primaryArea =
    primaryPoints.length > 1
      ? `${primaryLine} L ${primaryPoints[primaryPoints.length - 1].x.toFixed(1)} ${(
        padT + plotH
      ).toFixed(1)} L ${primaryPoints[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`
      : ""

  const safeActiveIdx = Math.min(activePointIdx, Math.max(0, points.length - 1))
  const activeDatum = points[safeActiveIdx]
  const activePrimaryPt = primaryPoints[safeActiveIdx]

  const activeRevenueVal = activeDatum
    ? seriesMode === "bucket"
      ? activeDatum.revenue
      : activeDatum.cumulativeRevenue
    : 0
  const activeDuesVal = activeDatum
    ? seriesMode === "bucket"
      ? activeDatum.teacherDues
      : activeDatum.cumulativeTeacherDues
    : 0
  const activeNetVal = activeDatum
    ? seriesMode === "bucket"
      ? activeDatum.net
      : activeDatum.cumulativeNet
    : 0

  // ── Chart 2 Donut Geometry ────────────────────────────────────────────
  const planCurrency = activePlans?.currency || resolvedCurrency
  const totalActiveSubs =
    activePlans?.totalActiveSubscriptions ??
    activePlans?.totalActiveSubscribers ??
    0
  const totalPlanRevenue = activePlans?.totalRevenue ?? 0
  const focusedPlan = normalizedPlans.find((p) => p.id === hoveredPlanId) || null

  const donutRadius = 64
  const donutCircumference = 2 * Math.PI * donutRadius
  const donutSegments = React.useMemo(() => {
    let offsetAcc = 0
    return normalizedPlans.map((slice) => {
      const length = (slice.percentage / 100) * donutCircumference
      const gap = normalizedPlans.length > 1 ? 4 : 0
      const seg = {
        ...slice,
        dashArray: `${Math.max(0, length - gap)} ${donutCircumference}`,
        dashOffset: -offsetAcc,
      }
      offsetAcc += length
      return seg
    })
  }, [donutCircumference, normalizedPlans])

  // ── Chart 3 Computed Max ──────────────────────────────────────────────
  const selectedDayObj =
    weekDays.find((d) => d.dayLabel === activeDay) || weekDays[0] || null
  const weeklyMaxBar = Math.max(
    ...weekDays.map((d) => Math.max(d.totalCount, d.completedCount + d.scheduledCount)),
    1
  )

  // ── Chart 4 Selected Exam ─────────────────────────────────────────────
  const safeExamIdx = Math.min(activeExamIdx, Math.max(0, examRates.length - 1))
  const selectedExam = examRates[safeExamIdx] || null
  const selectedExamLabel = selectedExam
    ? formatExamLabel(selectedExam.label, safeExamIdx)
    : null

  return (
    <div className="flex flex-col gap-5">
      {/* ROW 1: Revenue & Teacher Dues Chart (8 cols) + Active Plans Donut (4 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* CHART 1: Revenue & Teacher Dues */}
        <div className="xl:col-span-8 p-5 sm:p-6 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-100">
            <div className="flex items-center gap-2">
              <span className="size-8 rounded-lg bg-amber-50 text-[#D97706] flex items-center justify-center">
                <TrendingUp className="size-4" />
              </span>
              <div>
                <h2 className="text-sm sm:text-base font-bold text-[#243B53] leading-tight">
                  Revenue &amp; Teacher Dues Trend
                </h2>
                <p className="text-[11px] sm:text-xs text-zinc-400">
                  Collected revenue vs teacher dues ({resolvedCurrency})
                </p>
              </div>
            </div>

            {/* Real Bucket vs Cumulative Toggle */}
            <div className="inline-flex items-center p-1 rounded-xl bg-zinc-100/90 border border-zinc-200/70 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setSeriesMode("bucket")}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer",
                  seriesMode === "bucket"
                    ? "bg-[#243B53] text-white shadow-2xs"
                    : "text-zinc-500 hover:text-[#243B53]"
                )}
              >
                Per Interval
              </button>
              <button
                type="button"
                onClick={() => setSeriesMode("cumulative")}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer",
                  seriesMode === "cumulative"
                    ? "bg-[#243B53] text-white shadow-2xs"
                    : "text-zinc-500 hover:text-[#243B53]"
                )}
              >
                Cumulative
              </button>
            </div>
          </div>

          {points.length === 0 ? (
            <div className="py-16 text-center flex flex-col items-center justify-center gap-2 text-zinc-400">
              <Inbox className="size-7 text-[#243B53]/40" />
              <p className="text-xs font-semibold text-[#243B53]">
                No revenue timeline data available
              </p>
            </div>
          ) : (
            <>
              {/* Interactive Readout Bar */}
              {activeDatum && (
                <div className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-[#243B53]/10 text-xs">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    <span className="font-extrabold text-[#243B53]">
                      {activeDatum.label}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-zinc-600">
                      <span className="size-2 rounded-full bg-[#F59E0B]" />
                      Revenue:{" "}
                      <strong className="text-[#243B53] tabular-nums">
                        {activeRevenueVal.toLocaleString()} {resolvedCurrency}
                      </strong>
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-zinc-600">
                      <span className="size-2 rounded-full bg-[#243B53]" />
                      Teacher Dues:{" "}
                      <strong className="text-[#243B53] tabular-nums">
                        {activeDuesVal.toLocaleString()} {resolvedCurrency}
                      </strong>
                    </span>
                  </div>

                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0D9488] tabular-nums">
                    <ArrowUpRight className="size-3.5" />
                    Net {activeNetVal.toLocaleString()} {resolvedCurrency}
                  </span>
                </div>
              )}

              {/* SVG Smooth Area Chart */}
              <div className="w-full overflow-x-auto">
                <svg
                  viewBox={`0 0 ${chartW} ${chartH}`}
                  className="w-full min-w-[460px] h-auto select-none"
                  role="img"
                  aria-label="Revenue and teacher dues trend chart"
                >
                  <defs>
                    <linearGradient id="overviewAreaOrange" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#FFB543" stopOpacity="0.38" />
                      <stop offset="100%" stopColor="#FFB543" stopOpacity="0.02" />
                    </linearGradient>
                  </defs>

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
                          {formatCompact(labelVal)}
                        </text>
                      </g>
                    )
                  })}

                  {primaryArea && <path d={primaryArea} fill="url(#overviewAreaOrange)" />}

                  <path
                    d={secondaryLine}
                    fill="none"
                    stroke="#243B53"
                    strokeWidth="2.25"
                    strokeDasharray="6 4"
                    strokeLinecap="round"
                  />

                  <path
                    d={primaryLine}
                    fill="none"
                    stroke="#F59E0B"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />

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

                  {points.map((item, idx) => {
                    const p1 = primaryPoints[idx]
                    const p2 = secondaryPoints[idx]
                    const isActive = idx === safeActiveIdx
                    const colWidth =
                      points.length <= 1 ? plotW : plotW / (points.length - 1)

                    return (
                      <g
                        key={item.bucketKey || `${item.label}-${idx}`}
                        className="cursor-pointer"
                        onMouseEnter={() => setActivePointIdx(idx)}
                        onClick={() => setActivePointIdx(idx)}
                      >
                        <rect
                          x={p1.x - colWidth / 2}
                          y={padT}
                          width={colWidth}
                          height={plotH + padB}
                          fill="transparent"
                        />

                        <circle
                          cx={p2.x}
                          cy={p2.y}
                          r={isActive ? 4.8 : 2.8}
                          fill={isActive ? "#243B53" : "#FFFFFF"}
                          stroke="#243B53"
                          strokeWidth="2"
                        />

                        {isActive && (
                          <circle
                            cx={p1.x}
                            cy={p1.y}
                            r={9.5}
                            fill="#FFB543"
                            opacity="0.25"
                          />
                        )}
                        <circle
                          cx={p1.x}
                          cy={p1.y}
                          r={isActive ? 5.2 : 3.2}
                          fill={isActive ? "#F59E0B" : "#FFFFFF"}
                          stroke="#F59E0B"
                          strokeWidth="2.4"
                        />

                        <text
                          x={p1.x}
                          y={chartH - 10}
                          textAnchor="middle"
                          className={cn(
                            points.length > 9 ? "text-[9.5px]" : "text-[11px]",
                            "transition-colors",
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
            </>
          )}

          {/* Footer Summary */}
          <div className="pt-3.5 border-t border-zinc-100 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-4 tabular-nums">
              <span className="text-zinc-500">
                Period Revenue:{" "}
                <strong className="text-[#243B53] font-extrabold">
                  {(revenueChart?.periodTotalRevenue ?? 0).toLocaleString()}{" "}
                  {resolvedCurrency}
                </strong>
              </span>
              <span className="text-zinc-500">
                Teacher Dues:{" "}
                <strong className="text-[#243B53] font-bold">
                  {(revenueChart?.periodTotalTeacherDues ?? 0).toLocaleString()}{" "}
                  {resolvedCurrency}
                </strong>
              </span>
            </div>
            <span className="text-xs font-bold text-[#0D9488] tabular-nums">
              Net: {(revenueChart?.periodNetRevenue ?? 0).toLocaleString()}{" "}
              {resolvedCurrency}
            </span>
          </div>
        </div>

        {/* CHART 2: Subscription Plan Mix Donut */}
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
                  Active subscriptions &amp; revenue share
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
                  ? `${formatPct(focusedPlan.percentage)}%`
                  : totalActiveSubs.toLocaleString()}
              </span>
              <span className="text-[11px] font-bold text-[#D97706] tabular-nums">
                {focusedPlan
                  ? `${focusedPlan.revenue.toLocaleString()} ${planCurrency}`
                  : `${totalPlanRevenue.toLocaleString()} ${planCurrency}`}
              </span>
            </div>
          </div>

          {/* Interactive Legend or Clean Empty State */}
          {normalizedPlans.length === 0 ? (
            <div className="p-4 rounded-xl bg-zinc-50/80 border border-dashed border-zinc-200 text-center flex flex-col items-center gap-1">
              <p className="text-xs font-semibold text-[#243B53]">
                No active subscription plans
              </p>
              <p className="text-[11px] text-zinc-400">
                Active subscribers ({(activePlans?.totalActiveSubscribers ?? 0).toLocaleString()}) will appear here by plan.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {normalizedPlans.map((plan) => {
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
                        {formatPct(plan.percentage)}%
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* ROW 2: Weekly LiveKit Sessions (6 cols) + Education Systems / Exam Rates (6 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* CHART 3: Weekly LiveKit Sessions */}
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

          {weekDays.length === 0 ? (
            <div className="py-12 text-center text-xs text-zinc-400">
              No weekly session data available.
            </div>
          ) : (
            <>
              <div className="h-52 flex items-end justify-between gap-2 sm:gap-4 pt-4 px-1">
                {weekDays.map((item) => {
                  const totalForDay = Math.max(
                    item.totalCount,
                    item.completedCount + item.scheduledCount
                  )
                  const totalPct =
                    totalForDay > 0
                      ? Math.max(8, Math.round((totalForDay / weeklyMaxBar) * 100))
                      : 0
                  const completedPct =
                    item.completedCount > 0
                      ? Math.max(8, Math.round((item.completedCount / weeklyMaxBar) * 100))
                      : 0
                  const isSelected = activeDay === item.dayLabel

                  return (
                    <button
                      key={item.date || item.dayLabel}
                      type="button"
                      onClick={() => setActiveDay(item.dayLabel)}
                      onMouseEnter={() => setActiveDay(item.dayLabel)}
                      className="flex-1 flex flex-col items-center gap-2 group cursor-pointer focus:outline-none"
                    >
                      <span
                        className={cn(
                          "text-[11px] font-extrabold tabular-nums transition-all px-1.5 py-0.5 rounded-md",
                          isSelected
                            ? "bg-amber-50 text-[#D97706]"
                            : "text-zinc-400 group-hover:text-[#243B53]"
                        )}
                      >
                        {item.completedCount}
                      </span>

                      <div className="w-full max-w-[38px] h-36 bg-zinc-100/90 rounded-xl relative overflow-hidden flex items-end">
                        {totalPct > 0 && (
                          <div
                            style={{ height: `${totalPct}%` }}
                            className="absolute inset-x-0 bottom-0 bg-[#243B53]/14 rounded-xl transition-all duration-300"
                          />
                        )}
                        {completedPct > 0 && (
                          <div
                            style={{ height: `${completedPct}%` }}
                            className={cn(
                              "relative z-10 w-full rounded-xl transition-all duration-300",
                              isSelected
                                ? "bg-gradient-to-t from-[#F59E0B] to-[#FFB543] shadow-sm"
                                : "bg-[#243B53] group-hover:bg-[#334E68]"
                            )}
                          />
                        )}
                      </div>

                      <span
                        className={cn(
                          "text-xs transition-colors",
                          isSelected
                            ? "font-extrabold text-[#243B53]"
                            : "font-medium text-zinc-400 group-hover:text-[#243B53]"
                        )}
                      >
                        {item.dayLabel}
                      </span>
                    </button>
                  )
                })}
              </div>

              {/* Selected Day Breakdown Strip */}
              {selectedDayObj && (
                <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#243B53]/10 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-semibold text-zinc-400 uppercase">
                      {selectedDayObj.dayLabel} Private 1:1
                    </span>
                    <span className="text-sm font-extrabold text-[#243B53] flex items-center gap-1 mt-0.5 tabular-nums">
                      <Users className="size-3.5 text-[#243B53]" />
                      {selectedDayObj.privateCount}
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-semibold text-zinc-400 uppercase">
                      Group Live
                    </span>
                    <span className="text-sm font-extrabold text-[#243B53] flex items-center gap-1 mt-0.5 tabular-nums">
                      <Video className="size-3.5 text-[#F59E0B]" />
                      {selectedDayObj.groupCount}
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-semibold text-zinc-400 uppercase">
                      Attendance
                    </span>
                    <span className="text-sm font-extrabold text-[#0D9488] mt-0.5 tabular-nums">
                      {formatPct(selectedDayObj.attendanceRate)}%
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-semibold text-zinc-400 uppercase">
                      Avg Rating
                    </span>
                    <span className="text-sm font-extrabold text-[#D97706] flex items-center gap-1 mt-0.5 tabular-nums">
                      <Star className="size-3.5 fill-[#FFB543] text-[#FFB543]" />
                      {selectedDayObj.avgRating != null
                        ? selectedDayObj.avgRating.toFixed(1)
                        : "—"}
                    </span>
                  </div>
                </div>
              )}
            </>
          )}

          <div className="pt-2 border-t border-zinc-100 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500">
            <span>
              <strong className="text-[#243B53] font-extrabold tabular-nums">
                {(weeklyLiveKitSessions?.totalCompletedThisWeek ?? 0).toLocaleString()}
              </strong>{" "}
              sessions completed this week
            </span>
            <span className="text-[#0D9488] font-bold flex items-center gap-0.5 tabular-nums">
              <ArrowUpRight className="size-3.5" />{" "}
              {formatPct(weeklyLiveKitSessions?.weeklyAttendanceRate ?? 0)}% Weekly Attendance
            </span>
          </div>
        </div>

        {/* CHART 4: Education Systems & Exam Pass Rates */}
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
                    : "Exam Pass Rates"}
                </h2>
                <p className="text-[11px] sm:text-xs text-zinc-400">
                  {academicTab === "systems"
                    ? "Student distribution across active education systems"
                    : "Exam pass percentages & attempts breakdown"}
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
            systemsList.length === 0 ? (
              <div className="py-12 text-center text-xs text-zinc-400">
                No education system distribution data yet.
              </div>
            ) : (
              <div className="flex flex-col gap-5 flex-1 justify-between">
                {/* Segmented Combined Distribution Bar */}
                <div className="flex flex-col gap-2">
                  <div className="w-full h-3.5 rounded-full overflow-hidden flex gap-1 bg-zinc-100 p-0.5">
                    {systemsList.map((sys, idx) => {
                      const color = CHART_PALETTE[idx % CHART_PALETTE.length].color
                      return (
                        <div
                          key={sys.educationSystemId || `${sys.educationSystem}-${idx}`}
                          style={{
                            width: `${Math.max(sys.percentage, 0)}%`,
                            backgroundColor: color,
                          }}
                          title={`${sys.educationSystem || "Unassigned"}: ${formatPct(
                            sys.percentage
                          )}%`}
                          className="h-full first:rounded-l-full last:rounded-r-full transition-all duration-500"
                        />
                      )
                    })}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-400">
                    <span>
                      {(
                        educationSystemsAndTracks?.activeEducationSystemsCount ?? 0
                      ).toLocaleString()}{" "}
                      Active Education Systems
                    </span>
                    <span className="font-bold text-[#243B53] tabular-nums">
                      {(
                        educationSystemsAndTracks?.totalEnrolledStudents ?? 0
                      ).toLocaleString()}{" "}
                      Enrolled Students
                    </span>
                  </div>
                </div>

                {/* System Rows (strictly from API response) */}
                <div className="flex flex-col gap-3.5">
                  {systemsList.map((sys, idx) => {
                    const color = CHART_PALETTE[idx % CHART_PALETTE.length].color
                    const label = sys.educationSystem?.trim() || "Unassigned"
                    return (
                      <div
                        key={sys.educationSystemId || `${label}-${idx}`}
                        className="flex flex-col gap-1.5"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-bold text-[#243B53] capitalize truncate">
                            {label}
                          </span>
                          <div className="flex items-center gap-2 shrink-0 tabular-nums">
                            <span className="text-[11px] text-zinc-500">
                              {sys.studentCount.toLocaleString()} students
                            </span>
                            <span className="px-2 py-0.5 rounded-lg bg-[#243B53]/8 text-[#243B53] font-extrabold text-[11px]">
                              {formatPct(sys.percentage)}%
                            </span>
                          </div>
                        </div>
                        <div className="w-full h-2 bg-zinc-100 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${Math.min(100, Math.max(sys.studentCount > 0 ? 4 : 0, sys.percentage))}%`,
                              backgroundColor: color,
                            }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          ) : examRates.length === 0 ? (
            <div className="py-12 text-center text-xs text-zinc-400">
              No exam pass rate records available yet.
            </div>
          ) : (
            <div className="flex flex-col gap-4 flex-1 justify-between">
              {/* Vertical Exam Pass Rate Bars */}
              <div className="relative h-48 flex items-end justify-between gap-2 sm:gap-3 pt-4 px-1">
                <div className="pointer-events-none absolute inset-x-0 bottom-[56%] border-t border-dashed border-amber-400/80 z-0">
                  <span className="absolute right-0 -top-4 text-[10px] font-bold text-[#D97706] bg-white px-1">
                    50% Pass Mark
                  </span>
                </div>

                {examRates.map((item, idx) => {
                  const isFocused = safeExamIdx === idx
                  const { short, full } = formatExamLabel(item.label, idx)
                  const barHeight = Math.min(100, Math.max(0, item.passRate))

                  return (
                    <button
                      key={`${item.label || idx}-${idx}`}
                      type="button"
                      title={full}
                      onClick={() => setActiveExamIdx(idx)}
                      onMouseEnter={() => setActiveExamIdx(idx)}
                      className="relative z-10 flex-1 flex flex-col items-center gap-1.5 group cursor-pointer focus:outline-none min-w-0"
                    >
                      <span
                        className={cn(
                          "text-[11px] font-extrabold tabular-nums transition-colors",
                          isFocused ? "text-[#D97706]" : "text-zinc-500"
                        )}
                      >
                        {formatPct(item.passRate)}%
                      </span>
                      <div className="w-full max-w-[38px] h-32 bg-zinc-100/90 rounded-xl overflow-hidden flex items-end">
                        {barHeight > 0 && (
                          <div
                            style={{ height: `${Math.max(8, barHeight)}%` }}
                            className={cn(
                              "w-full rounded-xl transition-all duration-300",
                              isFocused
                                ? "bg-gradient-to-t from-[#F59E0B] to-[#FFB543]"
                                : "bg-[#243B53] group-hover:bg-[#0D9488]"
                            )}
                          />
                        )}
                      </div>
                      <span
                        className={cn(
                          "text-[11px] transition-colors max-w-full truncate",
                          isFocused
                            ? "font-extrabold text-[#243B53]"
                            : "font-medium text-zinc-400"
                        )}
                      >
                        {short}
                      </span>
                    </button>
                  )
                })}
              </div>

              {/* Selected Exam Rate Detail Pill (strictly API fields) */}
              {selectedExam && selectedExamLabel && (
                <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#243B53]/10 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <Award className="size-4 text-[#F59E0B] shrink-0" />
                    <span className="font-extrabold text-[#243B53] truncate">
                      {selectedExamLabel.full}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 tabular-nums">
                    <span className="text-zinc-500">
                      Pass Rate:{" "}
                      <strong className="text-[#0D9488]">
                        {formatPct(selectedExam.passRate)}%
                      </strong>
                    </span>
                    <span className="text-zinc-500">
                      Passed:{" "}
                      <strong className="text-[#243B53]">
                        {selectedExam.passedAttempts} / {selectedExam.totalAttempts}
                      </strong>
                    </span>
                    <span className="text-zinc-500">
                      Exams:{" "}
                      <strong className="text-[#243B53]">
                        {selectedExam.totalExams}
                      </strong>
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Card Footer */}
          <div className="pt-2 border-t border-zinc-100 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500">
            <span className="truncate">
              {academicTab === "systems"
                ? stageBreakdown.length > 0
                  ? stageBreakdown
                      .map(
                        (st) =>
                          `${st.stageName || "Stage"} (${formatPct(st.percentage)}%)`
                      )
                      .join(" • ")
                  : "No stage breakdown recorded"
                : `${(coursesAndExams?.publishedExamsCount ?? 0).toLocaleString()} Published Exams (${(
                    coursesAndExams?.examsCount ?? 0
                  ).toLocaleString()} Total)`}
            </span>
            <span className="font-extrabold text-[#243B53] shrink-0 tabular-nums">
              {academicTab === "systems"
                ? `${formatPct(educationSystemsAndTracks?.mappedPercent ?? 0)}% Mapped`
                : `${formatPct(coursesAndExams?.overallPassRate ?? 0)}% Overall Pass`}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
