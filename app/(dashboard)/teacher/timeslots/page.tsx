"use client"

import { PageHeader } from "@/components/layout/PageHeader"
import { TeacherTimeSlotsPage } from "@/features/teacher-portal/components/TeacherTimeSlotsPage"

export default function TeacherTimeSlotsRoute() {
  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title="My Timeslots"
        description="Manage and publish your weekly teaching availability windows."
      />
      <main className="p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
        <TeacherTimeSlotsPage />
      </main>
    </div>
  )
}
