"use client"

import * as React from "react"
import Link from "next/link"
import {
  Plus,
  Sparkles,
  UserPlus,
  BookOpen,
  Radio,
  ShieldCheck,
  TrendingUp,
} from "lucide-react"
import { cn } from "@/lib/utils"
import {
  OverviewTimeframe,
  TIMEFRAME_OPTIONS,
} from "../data/overviewMockData"

interface OverviewHeroBannerProps {
  timeframe: OverviewTimeframe
  onTimeframeChange: (tf: OverviewTimeframe) => void
}

const LIVE_HIGHLIGHTS: Record<
  OverviewTimeframe,
  { liveRooms: string; revenue: string; uptime: string }
> = {
  today: {
    liveRooms: "12 LiveKit Rooms Active",
    revenue: "28,450 EGP Collected Today",
    uptime: "99.9% Platform Health",
  },
  week: {
    liveRooms: "412 Weekly Live Classes",
    revenue: "146,800 EGP Weekly Revenue",
    uptime: "95.4% Attendance Rate",
  },
  month: {
    liveRooms: "1,648 Monthly Sessions",
    revenue: "486,200 EGP Monthly Revenue",
    uptime: "94.2% Invoice Collection",
  },
  term: {
    liveRooms: "6,420 Term Live Sessions",
    revenue: "1.94M EGP Term Revenue",
    uptime: "89.1% Exam Pass Rate",
  },
}

export function OverviewHeroBanner({
  timeframe,
  onTimeframeChange,
}: OverviewHeroBannerProps) {
  const highlights = LIVE_HIGHLIGHTS[timeframe]

  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#243B53] via-[#2B4662] to-[#1B3147] text-white p-5 sm:p-7 lg:p-8 shadow-lg shadow-[#243B53]/15 border border-[#243B53]/25">
      {/* Subtle Geometric Texture & Warm Glows */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.06)_1px,transparent_0)] [background-size:24px_24px]" />
      <div className="pointer-events-none absolute -top-24 -right-20 size-72 rounded-full bg-[#FFB543]/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 left-1/3 size-64 rounded-full bg-[#0D9488]/20 blur-3xl" />

      <div className="relative z-10 flex flex-col gap-6">
        {/* Top Row: Badge + Timeframe Switcher */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-[#F59E0B]/20 text-[#FFD27D] border border-[#FFB543]/35">
              <Sparkles className="size-3.5 text-[#FFB543]" />
              Admin Command Center
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-200 border border-emerald-400/25">
              <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Academic Term 2026 / 2027
            </span>
          </div>

          {/* Interactive Timeframe Pills */}
          <div
            role="tablist"
            aria-label="Overview Timeframe"
            className="inline-flex flex-wrap items-center p-1 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-md self-start md:self-auto"
          >
            {TIMEFRAME_OPTIONS.map((opt) => {
              const active = timeframe === opt.id
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onTimeframeChange(opt.id)}
                  className={cn(
                    "px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer",
                    active
                      ? "bg-gradient-to-r from-[#FFB543] to-[#F59E0B] text-white shadow-sm"
                      : "text-slate-200/80 hover:text-white hover:bg-white/10"
                  )}
                >
                  {opt.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Main Hero Row: Title & Live Telemetry + Quick CTAs */}
        <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6">
          <div className="flex flex-col gap-2.5 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight">
              Innovation LMS — Complete Academy Operations
            </h2>
            <p className="text-xs sm:text-sm text-slate-200/85 leading-relaxed">
              Unified visibility across Students, Faculty, Parents, LiveKit
              Classrooms, Curriculum Courses, Smart Exams, Subscriptions &amp;
              Teacher Payouts.
            </p>

            {/* Telemetry Chips */}
            <div className="flex flex-wrap items-center gap-2 pt-1.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white/10 text-white border border-white/15">
                <Radio className="size-3.5 text-[#FFB543]" />
                {highlights.liveRooms}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white/10 text-white border border-white/15">
                <TrendingUp className="size-3.5 text-emerald-300" />
                {highlights.revenue}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white/10 text-white border border-white/15">
                <ShieldCheck className="size-3.5 text-[#FFB543]" />
                {highlights.uptime}
              </span>
            </div>
          </div>

          {/* Primary Actions (White text on Orange CTA + Glass secondary) */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              href="/student/add"
              className="inline-flex items-center justify-center gap-2 h-10 px-4 sm:px-5 rounded-xl bg-gradient-to-r from-[#FFB543] to-[#F59E0B] hover:brightness-105 text-white font-bold text-xs shadow-md shadow-[#F59E0B]/25 transition-all active:scale-[0.98]"
            >
              <Plus className="size-4 stroke-[2.5]" />
              <span>Add Student</span>
            </Link>
            <Link
              href="/teacher/add"
              className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-white/12 hover:bg-white/20 text-white font-semibold text-xs border border-white/20 transition-all"
            >
              <UserPlus className="size-4 text-[#FFB543]" />
              <span>Add Teacher</span>
            </Link>
            <Link
              href="/courses/add"
              className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-white/12 hover:bg-white/20 text-white font-semibold text-xs border border-white/20 transition-all"
            >
              <BookOpen className="size-4 text-[#FFB543]" />
              <span>New Course</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
