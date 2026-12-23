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
import {
  KPI_BY_TIMEFRAME,
  OverviewKpiItem,
  OverviewTimeframe,
} from "../data/overviewMockData"

export interface OverviewStatsProps {
  timeframe: OverviewTimeframe
}

const KPI_ICONS: Record<
  string,
  React.ComponentType<{ className?: string }>
> = {
  students: GraduationCap,
  teachers: UserCheck,
  parents: Users,
  revenue: Wallet,
  sessions: Radio,
  exams: FileCheck2,
}

const ACCENT_STYLES: Record<
  OverviewKpiItem["accent"],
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
  const min = Math.min(...points)
  const max = Math.max(...points)
  const range = max - min || 1

  const coords = points.map((v, i) => {
    const x = pad + (i / Math.max(1, points.length - 1)) * (width - pad * 2)
    const y = height - pad - ((v - min) / range) * (height - pad * 2)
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
      <path d={areaPath} fill={fill} />
      <path
        d={linePath}
        fill="none"
        stroke={stroke}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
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

export function OverviewStats({ timeframe }: OverviewStatsProps) {
  const items = KPI_BY_TIMEFRAME[timeframe]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
      {items.map((stat) => {
        const Icon = KPI_ICONS[stat.id] || GraduationCap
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
                  <span className="text-2xl font-extrabold text-[#243B53] tracking-tight block leading-tight mt-0.5 tabular-nums">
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
                    style.badge
                  )}
                >
                  {stat.change}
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
