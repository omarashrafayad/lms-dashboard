"use client"

import * as React from "react"
import Link from "next/link"
import { PageHeader } from "@/components/layout/PageHeader"
import { OverviewStats } from "../components/OverviewStats"
import { OverviewCharts } from "../components/OverviewCharts"
import { OverviewQuickActions } from "../components/OverviewQuickActions"
import { OverviewRecentLists } from "../components/OverviewRecentLists"
import { useDashboardOverview } from "../hooks/useOverview"
import LoadingSpinner from "@/components/shared/LoadingSpinner"
import GlobalError from "@/components/shared/globalerror"
import { Plus, Sparkles, UserPlus, GraduationCap, Users } from "lucide-react"

export default function DashboardOverviewPage() {
  const {
    data: overviewData,
    isLoading,
    isError,
  } = useDashboardOverview({
    recentStudentsLimit: 5,
    recentTeachersLimit: 5,
  })

  return (
    <div className="flex flex-col min-h-full">
      {/* Top Header */}
      <PageHeader
        title="Dashboard Overview"
        description="Welcome back! Here is your school's daily activity, student enrollment, and teacher operations."
      />

      {/* Main Content Area */}
      <main className="p-6 md:p-8 flex flex-col gap-7 max-w-7xl w-full">
        {/* Navy + Orange Hero Welcome Banner */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#243B53] via-[#2B4662] to-[#1E3A54] text-white p-6 md:p-8 shadow-md border border-[#243B53]/20">
          <div className="pointer-events-none absolute -top-24 -right-20 size-72 rounded-full bg-[#FFB543]/25 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-1/4 size-64 rounded-full bg-[#F59E0B]/15 blur-3xl" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex flex-col gap-2">
              <span className="inline-flex items-center gap-1.5 w-fit px-3 py-1 rounded-full text-[11px] font-bold bg-[#F59E0B]/20 text-[#FFD27D] border border-[#FFB543]/35">
                <Sparkles className="size-3.5 text-[#FFB543]" />
                Admin Command Center
              </span>
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white">
                Academy Operations Overview
              </h1>
              <p className="text-xs md:text-sm text-slate-200/85 max-w-xl">
                Monitor enrollments, active faculty, curriculum systems, and daily live sessions in real time.
              </p>

              {!isLoading && !isError && overviewData && (
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-white/10 text-white border border-white/15">
                    <GraduationCap className="size-3.5 text-[#FFB543]" />
                    {(overviewData.totalStudents ?? 0).toLocaleString()} Students
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-white/10 text-white border border-white/15">
                    <Users className="size-3.5 text-[#FFB543]" />
                    {(overviewData.totalTeachers ?? 0).toLocaleString()} Teachers
                  </span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/student/add"
                className="inline-flex items-center gap-2 h-10 px-5 rounded-xl bg-gradient-to-r from-[#FFB543] to-[#F59E0B] hover:brightness-105 text-[#1E3348] font-bold text-xs shadow-sm transition-all"
              >
                <Plus className="size-4 stroke-[2.5]" />
                <span>Add Student</span>
              </Link>
              <Link
                href="/teacher/add"
                className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-white/12 hover:bg-white/20 text-white font-semibold text-xs border border-white/20 transition-all"
              >
                <UserPlus className="size-4 text-[#FFB543]" />
                <span>Add Teacher</span>
              </Link>
            </div>
          </div>
        </section>

        {isLoading ? (
          <LoadingSpinner title="loading dashboard overview" />
        ) : isError ? (
          <GlobalError />
        ) : (
          <>
            {/* Metric KPI Cards */}
            <section aria-label="Key Performance Indicators">
              <OverviewStats data={overviewData} />
            </section>

            {/* Quick Shortcuts */}
            <section aria-label="Quick Actions">
              <OverviewQuickActions />
            </section>

            {/* Charts & Distribution */}
            <section aria-label="Analytics & Curriculum Distribution">
              <OverviewCharts
                educationSystems={overviewData?.educationSystems}
                totalStudents={overviewData?.totalStudents}
              />
            </section>

            {/* Recent Students & Teachers Highlights */}
            <section aria-label="Recent Students and Teachers">
              <OverviewRecentLists
                recentStudents={overviewData?.recentStudents}
                activeTeachers={overviewData?.activeTeacherList}
              />
            </section>
          </>
        )}
      </main>
    </div>
  )
}
