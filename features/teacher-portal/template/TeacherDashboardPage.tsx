"use client"

import * as React from "react"
import { PageHeader } from "@/components/layout/PageHeader"
import { TeacherOverviewContent } from "../components/TeacherOverviewContent"

export function TeacherDashboardPage() {
  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title="Instructor Overview"
        description="Monitor live classes, manage upcoming tutoring sessions, and track your financial earnings."
      />

      <main className="p-4 sm:p-6 lg:p-8 flex flex-col gap-6 sm:gap-8 max-w-7xl w-full mx-auto pb-16">
        <TeacherOverviewContent />
      </main>
    </div>
  )
}
