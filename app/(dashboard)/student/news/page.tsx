"use client"

import { PageHeader } from "@/components/layout/PageHeader"
import { StudentNewsView } from "@/features/dashboard/student-portal/components/StudentNewsView"

export default function StudentNewsRoute() {
  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title="News & Announcements"
        description="Read the latest educational updates, exam schedules, and platform news."
      />
      <main className="p-6 md:p-8 max-w-7xl w-full mx-auto">
        <StudentNewsView />
      </main>
    </div>
  )
}
