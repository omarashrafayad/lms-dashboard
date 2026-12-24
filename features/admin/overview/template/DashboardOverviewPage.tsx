"use client"

import * as React from "react"
import { PageHeader } from "@/components/layout/PageHeader"
import LoadingSpinner from "@/components/shared/LoadingSpinner"
import GlobalError from "@/components/shared/globalerror"
import { OverviewHeroBanner } from "../components/OverviewHeroBanner"
import { OverviewStats } from "../components/OverviewStats"
import { OverviewQuickActions } from "../components/OverviewQuickActions"
import { OverviewCharts } from "../components/OverviewCharts"
import { OverviewModulesHub } from "../components/OverviewModulesHub"
import { OverviewRecentLists } from "../components/OverviewRecentLists"
import { useDashboardOverview } from "../hooks/useOverview"
import { OverviewPeriod } from "../types/overview.types"

export default function DashboardOverviewPage() {
  const [period, setPeriod] = React.useState<OverviewPeriod>("today")

  const {
    data: overview,
    isLoading,
    isFetching,
    isError,
  } = useDashboardOverview({
    period,
    recentStudentsLimit: 5,
    recentTeachersLimit: 5,
    recentInvoicesLimit: 5,
    upcomingSessionsLimit: 5,
  })

  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title="Dashboard Overview"
        description="Complete executive overview of students, faculty, parents, LiveKit sessions, courses, exams, and billing."
      />

      <main className="p-4 sm:p-6 lg:p-8 flex flex-col gap-6 sm:gap-7 max-w-[1440px] w-full mx-auto pb-16">
        {/* Executive Navy + Orange Command Banner with Period Switcher */}
        <OverviewHeroBanner
          period={period}
          onPeriodChange={setPeriod}
          periodLabel={overview?.periodLabel}
          hero={overview?.hero}
          currency={overview?.currency}
          isFetching={isFetching && !isLoading}
        />

        {isLoading ? (
          <div className="py-12">
            <LoadingSpinner title="Loading dashboard overview..." />
          </div>
        ) : isError || !overview ? (
          <GlobalError />
        ) : (
          <>
            {/* 6 System-Wide KPI Cards with Real Sparklines */}
            <section aria-label="Key Performance Indicators">
              <OverviewStats
                kpis={overview.kpis}
                currency={overview.currency}
                periodLabel={overview.periodLabel}
              />
            </section>

            {/* Interactive Multi-Chart Analytics Suite (4 Charts) */}
            <section aria-label="Analytics and Interactive Charts">
              <OverviewCharts
                revenueChart={overview.revenueChart}
                activePlans={overview.activePlans}
                weeklyLiveKitSessions={overview.weeklyLiveKitSessions}
                educationSystemsAndTracks={overview.educationSystemsAndTracks}
                coursesAndExams={overview.kpis?.coursesAndExams}
                currency={overview.currency}
              />
            </section>

            {/* One-Click Admin Workflows */}
            <section aria-label="Quick Actions">
              <OverviewQuickActions />
            </section>

            {/* Complete LMS Ecosystem Modules Snapshot */}
            <section aria-label="LMS Ecosystem Modules">
              <OverviewModulesHub
                modules={overview.modules}
                currency={overview.currency}
              />
            </section>

            {/* LiveKit Sessions Monitor + Tabbed Students/Teachers/Invoices Feed */}
            <section aria-label="Live Operations and Recent Activity">
              <OverviewRecentLists
                liveAndUpcomingSessions={overview.liveAndUpcomingSessions}
                recentDirectoryAndBilling={overview.recentDirectoryAndBilling}
                currency={overview.currency}
              />
            </section>
          </>
        )}
      </main>
    </div>
  )
}
