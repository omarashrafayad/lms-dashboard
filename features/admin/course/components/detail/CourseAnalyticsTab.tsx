"use client"

import * as React from "react"
import {
  Users,
  BookOpen,
  Video,
  Award,
  TrendingUp,
  CheckCircle2,
  Clock,
  Inbox,
} from "lucide-react"
import { useCourseAnalysis } from "../../hooks/useCourses"
import LoadingSpinner from "@/components/shared/LoadingSpinner"

export interface CourseAnalyticsTabProps {
  courseId: string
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

export function CourseAnalyticsTab({ courseId }: CourseAnalyticsTabProps) {
  const { data: analysis, isLoading, isError } = useCourseAnalysis(courseId, 10)

  if (isLoading) {
    return (
      <div className="py-16 bg-white rounded-2xl border border-zinc-200/80">
        <LoadingSpinner title="Loading course analysis..." />
      </div>
    )
  }

  if (isError || !analysis) {
    return (
      <div className="py-14 px-6 bg-white rounded-2xl border border-zinc-200/80 text-center flex flex-col items-center gap-2">
        <Inbox className="size-6 text-[#243B53]/50" />
        <h4 className="text-sm font-bold text-[#243B53]">
          No Course Analysis Available
        </h4>
        <p className="text-xs text-zinc-500">
          Unable to load analytics data for this course from the server.
        </p>
      </div>
    )
  }

  const kpis = [
    {
      label: "Total Students",
      value: analysis.totalStudents ?? 0,
      sub: `${analysis.activeStudents ?? 0} active · ${analysis.completedStudents ?? 0} completed`,
      icon: Users,
      iconBg: "bg-[#243B53]/10 text-[#243B53]",
    },
    {
      label: "Completion Rate",
      value: `${Math.round(analysis.completionRate ?? 0)}%`,
      sub: `Avg. progress: ${Math.round(analysis.averageProgressPercentage ?? 0)}%`,
      icon: TrendingUp,
      iconBg: "bg-amber-50 text-[#D97706]",
    },
    {
      label: "Lessons Published",
      value: `${analysis.publishedLessons ?? 0} / ${analysis.totalLessons ?? 0}`,
      sub: "Published vs total curriculum lessons",
      icon: BookOpen,
      iconBg: "bg-[#243B53]/10 text-[#243B53]",
    },
    {
      label: "Live Sessions",
      value: analysis.totalSessions ?? 0,
      sub: `${analysis.upcomingSessions ?? 0} upcoming · ${analysis.completedSessions ?? 0} completed`,
      icon: Video,
      iconBg: "bg-amber-50 text-[#D97706]",
    },
  ]

  const activities = analysis.lastActivity || []

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-200">
      {/* 4 Real KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((item) => {
          const Icon = item.icon
          return (
            <div
              key={item.label}
              className="bg-white rounded-2xl border border-zinc-200/80 shadow-2xs p-5 flex flex-col justify-between gap-3"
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

      {/* Progress & Exam Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-zinc-200/80 shadow-2xs p-6 flex flex-col gap-5">
          <div className="flex items-center gap-2.5 pb-3 border-b border-zinc-100">
            <CheckCircle2 className="size-4 text-[#F59E0B]" />
            <h3 className="text-sm font-bold text-[#243B53]">
              Learner Progress Breakdown
            </h3>
          </div>

          <div className="flex flex-col gap-4">
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-zinc-600 font-medium">Average Progress</span>
                <span className="font-bold text-[#243B53]">
                  {Math.round(analysis.averageProgressPercentage ?? 0)}%
                </span>
              </div>
              <div className="w-full h-2.5 bg-zinc-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#FFB543] to-[#F59E0B] rounded-full"
                  style={{
                    width: `${Math.min(100, Math.max(0, analysis.averageProgressPercentage ?? 0))}%`,
                  }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-zinc-600 font-medium">Course Completion Rate</span>
                <span className="font-bold text-[#243B53]">
                  {Math.round(analysis.completionRate ?? 0)}%
                </span>
              </div>
              <div className="w-full h-2.5 bg-zinc-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#243B53] rounded-full"
                  style={{
                    width: `${Math.min(100, Math.max(0, analysis.completionRate ?? 0))}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Exam Metrics Card */}
        <div className="bg-white rounded-2xl border border-zinc-200/80 shadow-2xs p-6 flex flex-col gap-5">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
            <div className="flex items-center gap-2.5">
              <Award className="size-4 text-[#243B53]" />
              <h3 className="text-sm font-bold text-[#243B53]">
                Course Assessment Performance
              </h3>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#243B53]/10 text-[#243B53]">
              {analysis.hasExam ? "Exam Linked" : "No Exam"}
            </span>
          </div>

          {!analysis.hasExam && (analysis.examAttempts ?? 0) === 0 ? (
            <div className="py-6 text-center text-xs text-zinc-400">
              No exam attempts have been recorded for this course yet.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3.5 text-xs">
              <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-100">
                <span className="text-[11px] text-zinc-400 block">Exam Attempts</span>
                <span className="text-lg font-extrabold text-[#243B53]">
                  {analysis.examAttempts ?? 0}
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-100">
                <span className="text-[11px] text-zinc-400 block">Passed Students</span>
                <span className="text-lg font-extrabold text-emerald-700">
                  {analysis.examPassedCount ?? 0}
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-100">
                <span className="text-[11px] text-zinc-400 block">Pass Rate</span>
                <span className="text-lg font-extrabold text-[#D97706]">
                  {Math.round(analysis.examPassRate ?? 0)}%
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-100">
                <span className="text-[11px] text-zinc-400 block">Avg. Exam Score</span>
                <span className="text-lg font-extrabold text-[#243B53]">
                  {analysis.averageExamScore !== null &&
                  analysis.averageExamScore !== undefined
                    ? `${Number(analysis.averageExamScore).toFixed(1)}%`
                    : "—"}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Recent Activity from Analysis */}
      <div className="bg-white rounded-2xl border border-zinc-200/80 shadow-2xs p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
          <div className="flex items-center gap-2.5">
            <Clock className="size-4 text-[#F59E0B]" />
            <h3 className="text-sm font-bold text-[#243B53]">Recent Activity</h3>
          </div>
          {analysis.lastActivityAt && (
            <span className="text-[11px] text-zinc-400">
              Last activity: {formatDateTime(analysis.lastActivityAt)}
            </span>
          )}
        </div>

        {activities.length === 0 ? (
          <div className="py-8 text-center text-xs text-zinc-400">
            No recent course activity recorded yet.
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
                    {act.title || act.action || "Course Activity"}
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
