"use client"

import * as React from "react"
import { PageHeader } from "@/components/layout/PageHeader"
import { OverviewHeroBanner } from "../components/OverviewHeroBanner"
import { OverviewStats } from "../components/OverviewStats"
import { OverviewQuickActions } from "../components/OverviewQuickActions"
import { OverviewCharts } from "../components/OverviewCharts"
import { OverviewModulesHub } from "../components/OverviewModulesHub"
import { OverviewRecentLists } from "../components/OverviewRecentLists"
import { OverviewTimeframe } from "../data/overviewMockData"

export default function DashboardOverviewPage() {
  const [timeframe, setTimeframe] = React.useState<OverviewTimeframe>("month")

  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title="Dashboard Overview"
        description="Complete executive overview of students, faculty, parents, LiveKit sessions, courses, exams, and billing."
      />

      <main className="p-4 sm:p-6 lg:p-8 flex flex-col gap-6 sm:gap-7 max-w-[1440px] w-full mx-auto pb-16">
        {/* Executive Navy + Orange Command Banner with Timeframe Switcher */}
        <OverviewHeroBanner
          timeframe={timeframe}
          onTimeframeChange={setTimeframe}
        />

        {/* 6 System-Wide KPI Cards with Trend Sparklines */}
        <section aria-label="Key Performance Indicators">
          <OverviewStats timeframe={timeframe} />
        </section>

        {/* Interactive Multi-Chart Analytics Suite (4 Charts) */}
        <section aria-label="Analytics and Interactive Charts">
          <OverviewCharts timeframe={timeframe} />
        </section>

        {/* One-Click Admin Workflows */}
        <section aria-label="Quick Actions">
          <OverviewQuickActions />
        </section>

        {/* Complete LMS Ecosystem Modules Snapshot */}
        <section aria-label="LMS Ecosystem Modules">
          <OverviewModulesHub />
        </section>

        {/* LiveKit Sessions Monitor + Tabbed Students/Teachers/Invoices Feed */}
        <section aria-label="Live Operations and Recent Activity">
          <OverviewRecentLists />
        </section>
      </main>
    </div>
  )
}
