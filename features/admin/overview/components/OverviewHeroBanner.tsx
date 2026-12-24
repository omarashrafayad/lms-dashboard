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
  Loader2,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { OverviewHeroData, OverviewPeriod } from "../types/overview.types"

const PERIOD_OPTIONS: { id: OverviewPeriod; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "week", label: "This Week" },
  { id: "month", label: "This Month" },
  { id: "term", label: "This Term" },
]

export interface OverviewHeroBannerProps {
  period: OverviewPeriod
  onPeriodChange: (period: OverviewPeriod) => void
  periodLabel?: string | null
  hero?: OverviewHeroData | null
  currency?: string | null
  isFetching?: boolean
}

export function OverviewHeroBanner({
  period,
  onPeriodChange,
  periodLabel,
  hero,
  currency,
  isFetching = false,
}: OverviewHeroBannerProps) {
  const resolvedCurrency = hero?.currency || currency || "EGP"
  const activeRooms = hero?.activeLiveKitRooms ?? 0
  const collectedRev = hero?.collectedRevenueInPeriod ?? 0
  const healthPct = hero?.platformHealthPercent ?? 0
  const activeTerm = hero?.activeTerm?.trim()
  const resolvedPeriodLabel =
    periodLabel?.trim() ||
    PERIOD_OPTIONS.find((p) => p.id === period)?.label ||
    period

  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#243B53] via-[#2B4662] to-[#1B3147] text-white p-5 sm:p-7 lg:p-8 shadow-lg shadow-[#243B53]/15 border border-[#243B53]/25">
      {/* Subtle Geometric Texture & Warm Glows */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.06)_1px,transparent_0)] [background-size:24px_24px]" />
      <div className="pointer-events-none absolute -top-24 -right-20 size-72 rounded-full bg-[#FFB543]/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 left-1/3 size-64 rounded-full bg-[#0D9488]/20 blur-3xl" />

      <div className="relative z-10 flex flex-col gap-6">
        {/* Top Row: Badges + Period Switcher */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-[#F59E0B]/20 text-[#FFD27D] border border-[#FFB543]/35">
              <Sparkles className="size-3.5 text-[#FFB543]" />
              Admin Command Center
            </span>

            {activeTerm && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-200 border border-emerald-400/25 capitalize">
                <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
                {activeTerm}
              </span>
            )}

            {isFetching && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/10 text-slate-200 border border-white/15">
                <Loader2 className="size-3 animate-spin text-[#FFB543]" />
                Updating...
              </span>
            )}
          </div>

          {/* Interactive Period Switcher */}
          <div
            role="tablist"
            aria-label="Overview Period"
            className="inline-flex flex-wrap items-center p-1 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-md self-start md:self-auto"
          >
            {PERIOD_OPTIONS.map((opt) => {
              const active = period === opt.id
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onPeriodChange(opt.id)}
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

            {/* Real Telemetry Chips from hero */}
            {hero && (
              <div className="flex flex-wrap items-center gap-2 pt-1.5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white/10 text-white border border-white/15 tabular-nums">
                  <Radio className="size-3.5 text-[#FFB543]" />
                  {activeRooms.toLocaleString()} Active LiveKit{" "}
                  {activeRooms === 1 ? "Room" : "Rooms"}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white/10 text-white border border-white/15 tabular-nums">
                  <TrendingUp className="size-3.5 text-emerald-300" />
                  {collectedRev.toLocaleString()} {resolvedCurrency} ({resolvedPeriodLabel})
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white/10 text-white border border-white/15 tabular-nums">
                  <ShieldCheck className="size-3.5 text-[#FFB543]" />
                  {healthPct}% Platform Health
                </span>
              </div>
            )}
          </div>

          {/* Primary Actions */}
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
