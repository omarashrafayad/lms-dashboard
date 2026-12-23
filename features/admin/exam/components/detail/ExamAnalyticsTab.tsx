"use client"

import * as React from "react"
import {
  Users,
  Award,
  CheckCircle2,
  XCircle,
  Clock,
  TrendingUp,
  Inbox,
} from "lucide-react"
import { ExamItem } from "../../types/exam.types"
import { useExamAnalytics } from "../../hooks/useExams"
import LoadingSpinner from "@/components/shared/LoadingSpinner"

interface ExamAnalyticsTabProps {
  exam: ExamItem
}

function formatDateTime(dateStr?: string | null): string {
  if (!dateStr) return "—"
  const d = new Date(dateStr)
  if (isNaN(d.getTime())) return "—"
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

export function ExamAnalyticsTab({ exam }: ExamAnalyticsTabProps) {
  const { data: analytics, isLoading, isError } = useExamAnalytics(exam.id)

  if (isLoading) {
    return (
      <div className="py-16 bg-white rounded-2xl border border-zinc-200/80">
        <LoadingSpinner title="Loading exam analytics..." />
      </div>
    )
  }

  if (isError || !analytics) {
    return (
      <div className="py-14 px-6 bg-white rounded-2xl border border-zinc-200/80 text-center flex flex-col items-center gap-2">
        <Inbox className="size-6 text-[#243B53]/50" />
        <h4 className="text-sm font-bold text-[#243B53]">
          No Exam Analytics Available
        </h4>
        <p className="text-xs text-zinc-500">
          Could not load analytics data for this exam from the server.
        </p>
      </div>
    )
  }

  const passRate = Math.round(analytics.passRate ?? 0)
  const failRate =
    analytics.attemptedStudents > 0
      ? Math.round((analytics.failedStudents / analytics.attemptedStudents) * 100)
      : 0

  const kpis = [
    {
      label: "Total Students",
      value: analytics.totalStudents ?? 0,
      sub: `${analytics.attemptedStudents ?? 0} attempted · ${analytics.notAttemptedStudents ?? 0} pending`,
      icon: Users,
      iconBg: "bg-[#243B53]/10 text-[#243B53]",
    },
    {
      label: "Average Score",
      value:
        analytics.averageScore !== null && analytics.averageScore !== undefined
          ? `${Number(analytics.averageScore).toFixed(1)}%`
          : "—",
      sub:
        analytics.highestScore !== null && analytics.highestScore !== undefined
          ? `High: ${analytics.highestScore}% · Low: ${analytics.lowestScore ?? 0}%`
          : "No graded scores yet",
      icon: Award,
      iconBg: "bg-amber-50 text-[#D97706]",
    },
    {
      label: "Pass Rate",
      value: `${passRate}%`,
      sub: `${analytics.passedStudents ?? 0} students passed`,
      icon: CheckCircle2,
      iconBg: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Fail Rate",
      value: `${failRate}%`,
      sub: `${analytics.failedStudents ?? 0} students failed`,
      icon: XCircle,
      iconBg: "bg-rose-50 text-rose-600",
    },
    {
      label: "Avg. Completion",
      value:
        analytics.averageCompletionMinutes !== null &&
        analytics.averageCompletionMinutes !== undefined
          ? `${Math.round(analytics.averageCompletionMinutes)} min`
          : "—",
      sub: `${analytics.questionCount ?? 0} questions · ${analytics.totalPoints ?? 0} pts`,
      icon: Clock,
      iconBg: "bg-[#243B53]/10 text-[#243B53]",
    },
  ]

  const activities = analytics.lastActivity || []

  return (
    <div className="flex flex-col gap-6">
      {/* 5 Real KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {kpis.map((item) => {
          const Icon = item.icon
          return (
            <div
              key={item.label}
              className="bg-white rounded-2xl border border-zinc-200/80 p-5 flex flex-col justify-between gap-3 shadow-2xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-500">
                  {item.label}
                </span>
                <div
                  className={`size-9 rounded-xl flex items-center justify-center ${item.iconBg}`}
                >
                  <Icon className="size-4" />
                </div>
              </div>
              <div>
                <span className="text-2xl font-extrabold text-[#243B53] block">
                  {item.value}
                </span>
                <span className="text-[11px] text-zinc-400 mt-1 block">
                  {item.sub}
                </span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Pass / Fail Breakdown */}
      <div className="bg-white rounded-2xl border border-zinc-200/80 shadow-2xs p-6 md:p-8 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="size-4 text-[#F59E0B]" />
            <h3 className="text-sm font-bold text-[#243B53]">
              Pass / Fail Breakdown
            </h3>
          </div>
          <span className="text-xs font-bold text-[#243B53]">
            {analytics.passedStudents} passed / {analytics.failedStudents} failed
          </span>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex-1 h-3.5 bg-zinc-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#FFB543] to-[#F59E0B] rounded-full transition-all duration-700"
              style={{ width: `${Math.min(100, Math.max(0, passRate))}%` }}
            />
          </div>
          <span className="text-xs font-bold text-[#243B53] shrink-0">
            {passRate}% passed
          </span>
        </div>
      </div>

      {/* Recent Activity from Analytics */}
      <div className="bg-white rounded-2xl border border-zinc-200/80 shadow-2xs p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
          <h3 className="text-sm font-bold text-[#243B53]">Recent Activity</h3>
          {analytics.lastActivityAt && (
            <span className="text-[11px] text-zinc-400">
              Last activity: {formatDateTime(analytics.lastActivityAt)}
            </span>
          )}
        </div>

        {activities.length === 0 ? (
          <div className="py-8 text-center text-xs text-zinc-400">
            No recent exam activity recorded yet.
          </div>
        ) : (
          <div className="divide-y divide-zinc-100">
            {activities.map((act, idx) => (
              <div
                key={act.id || idx}
                className="py-3 flex items-center justify-between gap-4 text-xs"
              >
                <div>
                  <span className="font-semibold text-[#243B53] block">
                    {act.title || act.action || "Exam Activity"}
                  </span>
                  {act.description && (
                    <span className="text-[11px] text-zinc-500">
                      {act.description}
                    </span>
                  )}
                </div>
                <span className="text-[11px] text-zinc-400 whitespace-nowrap">
                  {formatDateTime(act.timestamp || act.createdAt)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
