"use client"

import * as React from "react"
import Link from "next/link"
import {
  GraduationCap,
  UserCheck,
  Users,
  Wallet,
  Radio,
  FileCheck2,
  ArrowUpRight,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { OverviewKpisData } from "../types/overview.types"

export interface OverviewStatsProps {
  kpis?: OverviewKpisData | null
  currency?: string | null
  periodLabel?: string | null
}

type AccentTone = "navy" | "orange" | "teal"

interface KpiCardModel {
  id: string
  title: string
  value: string
  badge: string
  isNegative?: boolean
  sublabel: string
  href: string
  accent: AccentTone
  icon: React.ComponentType<{ className?: string }>
  sparkline: number[]
}

const ACCENT_STYLES: Record<
  AccentTone,
  {
    iconWrap: string
    badge: string
    stroke: string
    fill: string
    hoverBorder: string
  }
> = {
  navy: {
    iconWrap: "bg-[#243B53]/10 text-[#243B53]",
    badge: "bg-[#243B53]/8 text-[#243B53] border-[#243B53]/15",
    stroke: "#243B53",
    fill: "rgba(36, 59, 83, 0.10)",
    hoverBorder: "hover:border-[#243B53]/35",
  },
  orange: {
    iconWrap: "bg-amber-50 text-[#D97706]",
    badge: "bg-amber-50 text-[#B45309] border-amber-200/80",
    stroke: "#F59E0B",
    fill: "rgba(245, 158, 11, 0.14)",
    hoverBorder: "hover:border-[#F59E0B]/50",
  },
  teal: {
    iconWrap: "bg-teal-50 text-[#0D9488]",
    badge: "bg-teal-50 text-[#0F766E] border-teal-200/80",
    stroke: "#0D9488",
    fill: "rgba(13, 148, 136, 0.12)",
    hoverBorder: "hover:border-[#0D9488]/45",
  },
}

function formatNumber(n: number, maxDecimals = 1): string {
  return Number.isInteger(n) ? n.toLocaleString() : n.toFixed(maxDecimals)
}

function formatGrowth(pct: number): string {
  const formatted = Number.isInteger(pct) ? String(pct) : pct.toFixed(1)
  return `${pct > 0 ? "+" : ""}${formatted}%`
}

function MiniSparkline({
  points,
  stroke,
  fill,
}: {
  points: number[]
  stroke: string
  fill: string
}) {
  const width = 92
  const height = 30
  const pad = 3
  const safePoints = points.length >= 2 ? points : [0, 0]
  const min = Math.min(...safePoints)
  const max = Math.max(...safePoints)
  const isFlat = max === min

  const coords = safePoints.map((v, i) => {
    const x = pad + (i / Math.max(1, safePoints.length - 1)) * (width - pad * 2)
    const y = isFlat
      ? height - pad - 2
      : height - pad - ((v - min) / (max - min)) * (height - pad * 2)
    return { x, y }
  })

  const linePath = coords
    .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(" ")

  const areaPath = `${linePath} L${coords[coords.length - 1].x.toFixed(
    1
  )},${height} L${coords[0].x.toFixed(1)},${height} Z`

  const last = coords[coords.length - 1]

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-[88px] h-[30px] overflow-visible shrink-0"
      aria-hidden="true"
    >
      {!isFlat && <path d={areaPath} fill={fill} />}
      <path
        d={linePath}
        fill="none"
        stroke={stroke}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={isFlat ? 0.35 : 1}
      />
      <circle
        cx={last.x}
        cy={last.y}
        r="2.8"
        fill="#FFFFFF"
        stroke={stroke}
        strokeWidth="2"
      />
    </svg>
  )
}

export function OverviewStats({ kpis, currency, periodLabel }: OverviewStatsProps) {
  if (!kpis) return null

  const {
    enrolledStudents,
    verifiedFaculty,
    linkedParents,
    collectedRevenue,
    liveKitSessions,
    coursesAndExams,
  } = kpis

  const resolvedCurrency = collectedRevenue?.currency || currency || "EGP"
  const periodSuffix = periodLabel ? periodLabel.toLowerCase() : "in period"

  const cards: KpiCardModel[] = [
    {
      id: "students",
      title: "Enrolled Students",
      value: (enrolledStudents?.total ?? 0).toLocaleString(),
      badge: `+${(enrolledStudents?.newInPeriod ?? 0).toLocaleString()} ${periodSuffix}`,
      isNegative: (enrolledStudents?.growthPercent ?? 0) < 0,
      sublabel: `${formatNumber(enrolledStudents?.activeAccountsPercent ?? 0)}% active (${(
        enrolledStudents?.activeCount ?? 0
      ).toLocaleString()})`,
      href: "/student/student_list",
      accent: "navy",
      icon: GraduationCap,
      sparkline: enrolledStudents?.sparkline ?? [],
    },
    {
      id: "teachers",
      title: "Verified Faculty",
      value: (verifiedFaculty?.total ?? 0).toLocaleString(),
      badge: `${(verifiedFaculty?.onlineCount ?? 0).toLocaleString()} online`,
      isNegative: (verifiedFaculty?.growthPercent ?? 0) < 0,
      sublabel:
        verifiedFaculty?.avgSessionRating != null
          ? `${formatNumber(verifiedFaculty.avgSessionRating)}★ avg rating • ${(
              verifiedFaculty?.activeCount ?? 0
            ).toLocaleString()} active`
          : `${(verifiedFaculty?.activeCount ?? 0).toLocaleString()} active faculty`,
      href: "/teacher/teacher_list",
      accent: "orange",
      icon: UserCheck,
      sparkline: verifiedFaculty?.sparkline ?? [],
    },
    {
      id: "parents",
      title: "Linked Parents",
      value: (linkedParents?.total ?? 0).toLocaleString(),
      badge: `+${(linkedParents?.newInPeriod ?? 0).toLocaleString()} ${periodSuffix}`,
      isNegative: (linkedParents?.growthPercent ?? 0) < 0,
      sublabel: `${formatNumber(
        linkedParents?.avgChildrenPerFamily ?? 0,
        2
      )} avg children / family`,
      href: "/parent/parent_list",
      accent: "teal",
      icon: Users,
      sparkline: linkedParents?.sparkline ?? [],
    },
    {
      id: "revenue",
      title: "Collected Revenue",
      value: `${(collectedRevenue?.amount ?? 0).toLocaleString()} ${resolvedCurrency}`,
      badge: formatGrowth(collectedRevenue?.growthPercent ?? 0),
      isNegative: (collectedRevenue?.growthPercent ?? 0) < 0,
      sublabel: `${(collectedRevenue?.settledInvoicesCount ?? 0).toLocaleString()} settled ${
        (collectedRevenue?.settledInvoicesCount ?? 0) === 1
          ? "invoice"
          : "invoices"
      }`,
      href: "/subscriptions",
      accent: "orange",
      icon: Wallet,
      sparkline: collectedRevenue?.sparkline ?? [],
    },
    {
      id: "sessions",
      title: "LiveKit Sessions",
      value: (liveKitSessions?.total ?? 0).toLocaleString(),
      badge:
        (liveKitSessions?.liveNowCount ?? 0) > 0
          ? `${liveKitSessions.liveNowCount} Live Now`
          : `${(liveKitSessions?.completedCount ?? 0).toLocaleString()} completed`,
      isNegative: (liveKitSessions?.growthPercent ?? 0) < 0,
      sublabel: `${formatNumber(liveKitSessions?.attendanceRate ?? 0)}% attendance rate`,
      href: "/sessions",
      accent: "navy",
      icon: Radio,
      sparkline: liveKitSessions?.sparkline ?? [],
    },
    {
      id: "exams",
      title: "Courses & Exams",
      value: `${(coursesAndExams?.coursesCount ?? 0).toLocaleString()} / ${(
        coursesAndExams?.examsCount ?? 0
      ).toLocaleString()}`,
      badge: `${formatNumber(coursesAndExams?.overallPassRate ?? 0)}% Pass`,
      isNegative: (coursesAndExams?.growthPercent ?? 0) < 0,
      sublabel: `${(
        coursesAndExams?.examAttemptsInPeriod ?? 0
      ).toLocaleString()} attempts • ${(
        coursesAndExams?.publishedExamsCount ?? 0
      ).toLocaleString()} published`,
      href: "/academic/exams",
      accent: "teal",
      icon: FileCheck2,
      sparkline: coursesAndExams?.sparkline ?? [],
    },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
      {cards.map((stat) => {
        const Icon = stat.icon
        const style = ACCENT_STYLES[stat.accent]

        return (
          <Link
            key={stat.id}
            href={stat.href}
            className={cn(
              "p-5 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs hover:shadow-md transition-all duration-200 flex flex-col justify-between gap-4 group",
              style.hoverBorder
            )}
          >
            {/* Top row: Icon + Sparkline */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={cn(
                    "size-11 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105",
                    style.iconWrap
                  )}
                >
                  <Icon className="size-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-xs font-semibold text-zinc-500 block truncate">
                    {stat.title}
                  </span>
                  <span className="text-2xl font-extrabold text-[#243B53] tracking-tight block leading-tight mt-0.5 tabular-nums truncate">
                    {stat.value}
                  </span>
                </div>
              </div>

              <MiniSparkline
                points={stat.sparkline}
                stroke={style.stroke}
                fill={style.fill}
              />
            </div>

            {/* Bottom row: Trend Pill + Sublabel + Arrow */}
            <div className="flex items-center justify-between gap-2 pt-3 border-t border-zinc-100">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className={cn(
                    "text-[11px] font-bold rounded-full px-2.5 py-0.5 border shrink-0",
                    stat.isNegative
                      ? "bg-rose-50 text-rose-600 border-rose-200/80"
                      : style.badge
                  )}
                >
                  {stat.badge}
                </span>
                <span className="text-[11px] text-zinc-400 truncate">
                  {stat.sublabel}
                </span>
              </div>

              <ArrowUpRight className="size-4 text-zinc-300 group-hover:text-[#F59E0B] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
            </div>
          </Link>
        )
      })}
    </div>
  )
}
