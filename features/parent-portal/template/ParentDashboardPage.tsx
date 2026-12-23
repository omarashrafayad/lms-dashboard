"use client"

import * as React from "react"
import { PageHeader } from "@/components/layout/PageHeader"
import { ParentOverviewContent } from "../components/ParentOverviewContent"

export function ParentDashboardPage() {
  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title="Parent Overview"
        description="Monitor your children's academic progress, upcoming exams, subject grades, and tuition invoices."
      />

      <main className="p-4 sm:p-6 lg:p-8 flex flex-col gap-6 sm:gap-8 max-w-7xl w-full mx-auto pb-16">
        <ParentOverviewContent />
      </main>
    </div>
  )
}

export default ParentDashboardPage
